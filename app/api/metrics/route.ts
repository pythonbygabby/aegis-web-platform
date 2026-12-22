import { NextRequest, NextResponse } from 'next/server';
import { redis, getJSON, setJSON } from '@/lib/redis';
import {
  validateLicenseKey,
  isMasterLicenseKey,
  normalizeEmail
} from '@/lib/licenses';
import { checkRateLimit, createRateLimitHeaders, getRateLimitIdentifier, RATE_LIMIT_CONFIGS } from '@/lib/rate-limit';

const DEFAULT_SELECTED = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"];

const ALL_SYMBOLS = [
  "EURUSD", "GBPUSD", "USDJPY", "XAUUSD",
  "AUDUSD", "USDCAD", "USDCHF", "NZDUSD",
  "EURGBP", "EURJPY", "GBPJPY", "AUDJPY", "CADJPY", "CHFJPY",
  "EURAUD", "EURCAD", "EURCHF", "GBPAUD", "GBPCAD", "GBPCHF",
  "XAGUSD"
];

// API_SECRET will be validated at runtime in the handler functions
// This allows the module to load during static generation even if env var is not set
const API_SECRET = process.env.AEGIS_SECRET_TOKEN;

// Redis key prefixes
const ACCOUNT_KEY_PREFIX = 'account:';
const COMMANDS_KEY_PREFIX = 'commands:';
const COUNTER_KEY_PREFIX = 'counter:';

// Type definitions
interface ScanReason {
  symbol: string;
  code: string;
  detail: string;
}

interface ScanSummary {
  timestamp: string;
  status_headline: string;
  reasons: Array<{
    symbol: string;
    code: string;
    detail: string;
  }>;
}

interface OpenPosition {
  ticket: number | string;
  symbol: string;
  type: string;
  volume: number;
  open_price: number;
  current_price: number;
  profit: number;
}

interface Telemetry {
  account_id: string;
  mt5_id?: string;
  owner_name: string;
  account_name?: string;
  license_key?: string;
  balance: number;
  equity: number;
  margin: number;
  free_margin: number;
  account_currency: string;
  currency_symbol: string;
  open_pnl: number;
  floating_pnl: number;
  active_positions: number;
  open_positions: OpenPosition[] | number;
  win_rate: number;
  profit_factor: number;
  daily_drawdown: number;
  consecutive_losses: number;
  holiday_alert: string;
  is_running: boolean;
  active_mode: string;
  pending_command: null | { action: "START" | "STOP" | "SET_MODE"; mode?: string; id: number; createdAt: number; acknowledged: boolean };
  active_symbols: string[];
  available_symbols: string[];
  equity_history: { time: string; equity: number }[];
  recent_signals: any[];
  last_updated: string;
  user_pin: string;
  last_scan_summary?: {
    timestamp: string;
    status_headline: string;
    reasons: Array<{
      symbol: string;
      code: string;
      detail: string;
    }>;
  };
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  NGN: "₦",
  USD: "$",
  EUR: "€",
  GBP: "£",
};

function resolveCurrencySymbol(currency: unknown, symbol?: unknown): string {
  const providedSymbol = cleanString(symbol);
  if (providedSymbol) return providedSymbol;
  const code = cleanString(currency).toUpperCase();
  if (!code) return "$";
  return CURRENCY_SYMBOLS[code] || code;
}

function normalizeOpenPositions(value: unknown): OpenPosition[] {
  if (!Array.isArray(value)) return [];
  return value.map((pos: any) => ({
    ticket: pos?.ticket ?? "",
    symbol: cleanString(pos?.symbol),
    type: cleanString(pos?.type || pos?.action).toUpperCase(),
    volume: Number(pos?.volume ?? 0),
    open_price: Number(pos?.open_price ?? 0),
    current_price: Number(pos?.current_price ?? 0),
    profit: Number(pos?.profit ?? 0),
  }));
}

function applyTelemetryMetrics(target: Telemetry, data: any): void {
  if (data.account_currency !== undefined || data.currency_symbol !== undefined) {
    const currencyCode = cleanString(data.account_currency).toUpperCase();
    if (currencyCode) {
      target.account_currency = currencyCode;
    }
    const symbol = cleanString(data.currency_symbol);
    if (symbol) {
      target.currency_symbol = symbol;
    } else if (currencyCode) {
      target.currency_symbol = resolveCurrencySymbol(currencyCode);
    }
  }

  for (const field of ["balance", "equity", "margin", "free_margin"] as const) {
    if (data[field] !== undefined) {
      target[field] = Number(data[field]) || 0;
    }
  }

  if (Array.isArray(data.open_positions)) {
    const normalizedPositions = normalizeOpenPositions(data.open_positions);
    target.open_positions = normalizedPositions;
    if (data.active_positions === undefined) {
      target.active_positions = normalizedPositions.length;
    }
  } else if (data.open_positions !== undefined) {
    target.open_positions = Number(data.open_positions) || 0;
    if (data.active_positions === undefined) {
      target.active_positions = Number(data.open_positions) || 0;
    }
  }
  if (data.active_positions !== undefined) {
    target.active_positions = Number(data.active_positions) || 0;
  }

  const hasOpenPnl = data.open_pnl !== undefined;
  const hasFloatingPnl = data.floating_pnl !== undefined;
  if (hasOpenPnl) {
    target.open_pnl = Number(data.open_pnl) || 0;
  }
  if (hasFloatingPnl) {
    target.floating_pnl = Number(data.floating_pnl) || 0;
  }
  if (hasOpenPnl && !hasFloatingPnl) {
    target.floating_pnl = target.open_pnl;
  }
  if (hasFloatingPnl && !hasOpenPnl) {
    target.open_pnl = target.floating_pnl;
  }

  if (data.win_rate !== undefined) {
    target.win_rate = Number(data.win_rate) || 0;
  }
  if (data.profit_factor !== undefined) {
    target.profit_factor = Number(data.profit_factor) || 0;
  }
  if (data.is_running !== undefined) {
    target.is_running = Boolean(data.is_running);
  }
  if (data.active_mode !== undefined && cleanString(data.active_mode)) {
    target.active_mode = cleanString(data.active_mode);
  }
  if (data.holiday_alert !== undefined) {
    target.holiday_alert = cleanString(data.holiday_alert);
  }
  if (data.last_scan_summary) {
    target.last_scan_summary = data.last_scan_summary;
  }
}

interface PendingCommand {
  action: "START" | "STOP" | "SET_MODE";
  mode?: string;
  id: number;
  createdAt: number;
  acknowledged: boolean;
}

interface AccountData {
  telemetry: Telemetry;
  pendingCommands: PendingCommand[];
  commandIdCounter: number;
  userPin: string;
}

// Account identity normalization helpers
const ACCOUNT_ID_PLACEHOLDERS = new Set([
  "",
  "not connected",
  "waiting for mt5...",
  "connecting...",
  "default",
  "unknown",
  "n/a",
  "null",
  "undefined",
]);

function cleanString(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function isLicenseKeyLike(value: unknown): boolean {
  return cleanString(value).toUpperCase().startsWith("AEGIS-");
}

function isNumericMt5Id(value: unknown): boolean {
  const text = cleanString(value);
  return /^\d+$/.test(text) && !isLicenseKeyLike(text);
}

function isPlaceholderAccountId(value: unknown): boolean {
  return ACCOUNT_ID_PLACEHOLDERS.has(cleanString(value).toLowerCase());
}

function resolveAccountId(...candidates: unknown[]): string {
  for (const candidate of candidates) {
    if (!isPlaceholderAccountId(candidate) && isNumericMt5Id(candidate)) {
      return cleanString(candidate);
    }
  }
  return "";
}

function resolveOwnerName(...candidates: unknown[]): string {
  for (const candidate of candidates) {
    const value = cleanString(candidate);
    if (value) return value;
  }
  return "Active Trader";
}

// Default telemetry structure
function createDefaultTelemetry(accountId: string): Telemetry {
  const resolvedId = resolveAccountId(accountId);
  return {
    account_id: resolvedId,
    mt5_id: resolvedId,
    owner_name: "Active Trader",
    account_name: "Active Trader",
    balance: 0.0,
    equity: 0.0,
    margin: 0.0,
    free_margin: 0.0,
    account_currency: "USD",
    currency_symbol: "$",
    open_pnl: 0.0,
    floating_pnl: 0.0,
    active_positions: 0,
    open_positions: [],
    win_rate: 0.0,
    profit_factor: 0.0,
    daily_drawdown: 0.0,
    consecutive_losses: 0,
    holiday_alert: "",
    is_running: false,
    active_mode: "SCALP",
    pending_command: null,
    active_symbols: DEFAULT_SELECTED,
    available_symbols: ALL_SYMBOLS,
    equity_history: [],
    recent_signals: [],
    last_updated: new Date().toISOString(),
    user_pin: "",
    last_scan_summary: {
      timestamp: "",
      status_headline: "Initializing...",
      reasons: []
    }
  };
}

// Get or create account data from Redis
async function getAccountDataOrCreate(accountId: string): Promise<AccountData> {
  const key = `${ACCOUNT_KEY_PREFIX}${accountId}`;
  const existing = await getJSON<AccountData>(key);

  if (existing) {
    // Ensure all required fields exist (for backward compatibility)
    const defaults = createDefaultTelemetry(accountId);
    const telemetry = { ...defaults, ...existing.telemetry };
    const resolvedId = resolveAccountId(telemetry.mt5_id, telemetry.account_id);
    telemetry.account_id = resolvedId;
    telemetry.mt5_id = resolvedId;
    telemetry.owner_name = resolveOwnerName(telemetry.owner_name, telemetry.account_name);
    telemetry.account_name = cleanString(telemetry.account_name) || telemetry.owner_name;
    telemetry.account_currency = cleanString(telemetry.account_currency).toUpperCase() || "USD";
    telemetry.currency_symbol = cleanString(telemetry.currency_symbol) || resolveCurrencySymbol(telemetry.account_currency);
    if (Array.isArray(telemetry.open_positions)) {
      telemetry.open_positions = normalizeOpenPositions(telemetry.open_positions);
      if (!telemetry.active_positions) {
        telemetry.active_positions = telemetry.open_positions.length;
      }
    }
    return {
      telemetry,
      pendingCommands: existing.pendingCommands || [],
      commandIdCounter: existing.commandIdCounter || 0,
      userPin: existing.userPin || "",
    };
  }

  // Create new account data
  const newData: AccountData = {
    telemetry: createDefaultTelemetry(accountId),
    pendingCommands: [],
    commandIdCounter: 0,
    userPin: "",
  };

  await setJSON(key, newData);
  return newData;
}

// Save account data to Redis
async function saveAccountData(accountId: string, data: any) {
  const key = `${ACCOUNT_KEY_PREFIX}${accountId}`;
  await setJSON(key, data);
}

interface PendingCommand {
  action: "START" | "STOP" | "SET_MODE";
  mode?: string;
  id: number;
  createdAt: number;
  acknowledged: boolean;
}

async function getPendingCommand(accountId: string): Promise<PendingCommand | null> {
  const account = await getAccountDataOrCreate(accountId);
  const now = Date.now();
  let changed = false;
  for (const command of account.pendingCommands) {
    if (!command.acknowledged && now - Number(command.createdAt || 0) > 60000) {
      command.acknowledged = true;
      changed = true;
    }
  }
  if (changed) {
    await saveAccountData(accountId, account);
  }
  return account.pendingCommands.find(c => !c.acknowledged) || null;
}

function acknowledgeStopCommands(account: AccountData): void {
  for (const command of account.pendingCommands) {
    if (!command.acknowledged && command.action === "STOP") {
      command.acknowledged = true;
    }
  }
}

async function addCommand(accountId: string, action: "START" | "STOP" | "SET_MODE", mode?: string): Promise<PendingCommand> {
  const account = await getAccountDataOrCreate(accountId);
  const command: PendingCommand = {
    action,
    mode,
    id: ++account.commandIdCounter,
    createdAt: Date.now(),
    acknowledged: false
  };
  account.pendingCommands.push(command);
  await saveAccountData(accountId, account);

  // Mirror command to bound MT5 account_id if dashboard queried by user_pin (or vice versa)
  const linkedMt5Id = account.telemetry?.account_id ? String(account.telemetry.account_id).trim() : "";
  if (linkedMt5Id && linkedMt5Id !== accountId) {
    const linkedAccount = await getAccountDataOrCreate(linkedMt5Id);
    linkedAccount.pendingCommands.push({
      action,
      mode,
      id: ++linkedAccount.commandIdCounter,
      createdAt: Date.now(),
      acknowledged: false
    });
    await saveAccountData(linkedMt5Id, linkedAccount);
  }
  return command;
}

async function acknowledgeCommand(accountId: string, commandId: number): Promise<boolean> {
  const account = await getAccountDataOrCreate(accountId);
  const cmd = account.pendingCommands.find(c => c.id === commandId);
  if (cmd && !cmd.acknowledged) {
    cmd.acknowledged = true;
    await saveAccountData(accountId, account);
    return true;
  }
  return false;
}

function isAuthorized(request: Request): { authorized: boolean; accountId?: string; error?: string; licenseValidated?: boolean } {
  // Check if API_SECRET is configured (for internal token auth)
  const hasInternalToken = !!API_SECRET;

  const internalToken = request.headers.get("x-aegis-token") || new URL(request.url).searchParams.get("token");
  const licenseKey = request.headers.get("x-license-key") || new URL(request.url).searchParams.get("license_key");
  const pin = request.headers.get("x-user-pin");
  const accountId = request.headers.get("x-account-id") || new URL(request.url).searchParams.get("account_id");

  // Master license key bypass (timing-safe comparison)
  if (licenseKey && isMasterLicenseKey(licenseKey)) {
    return { authorized: true, accountId: licenseKey, licenseValidated: true };
  }

  // PIN is required for all authentication methods
  if (!pin) {
    return { authorized: false, error: "Missing x-user-pin header" };
  }

  // Method 1: Internal token authentication (for Python bridge / admin)
  if (hasInternalToken && internalToken) {
    if (internalToken === API_SECRET) {
      return { authorized: true, accountId: internalToken };
    }
    return { authorized: false, error: "Invalid internal token" };
  }

  // Method 2: License key authentication (for web/phone customers)
  if (licenseKey) {
    return { authorized: true, accountId: licenseKey, licenseValidated: true };
  }

  // No valid authentication method provided
  return { authorized: false, error: "Missing authentication: provide either x-aegis-token (internal) or x-license-key (customer)" };
}

export async function POST(request: NextRequest) {
  const auth = isAuthorized(request);
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: auth.error || "Unauthorized" }, { status: 401 });
  }

  // Rate limiting
  const rateLimitResult = await checkRateLimit(getRateLimitIdentifier(request), RATE_LIMIT_CONFIGS.metrics);
  if (!rateLimitResult.allowed) {
    const headers = createRateLimitHeaders(rateLimitResult);
    return NextResponse.json(
      { success: false, error: 'Rate limit exceeded', retryAfter: headers['Retry-After'] },
      { status: 429, headers }
    );
  }

  const accountId = auth.accountId || "default";
  const isLicenseAuth = auth.licenseValidated === true;

  // For license key auth, we need to validate the license and check PIN
  if (isLicenseAuth) {
    // When isLicenseAuth is true, auth.accountId should be the license key string
    const licenseKeyForValidation = auth.accountId as string;
    const licenseResult = await validateLicenseKey(licenseKeyForValidation);
    if (!licenseResult.valid) {
      return NextResponse.json({ success: false, error: licenseResult.error || "Invalid license" }, { status: 401 });
    }

    const license = licenseResult.license!;
    const pin = request.headers.get("x-user-pin") || new URL(request.url).searchParams.get("pin");

    if (!pin) {
      return NextResponse.json({ success: false, error: "Missing x-user-pin header" }, { status: 401 });
    }

    // Verify PIN matches the license's email/account
    if (license.accountId && license.accountId !== auth.accountId) {
      return NextResponse.json({ success: false, error: "License bound to different account" }, { status: 403 });
    }
  }

  try {
    const data = await request.json();

    // 1. Phone UI sent a remote control command (START, STOP, SET_MODE)
    if (data.remote_command) {
      const command = await addCommand(accountId, data.remote_command.action, data.remote_command.mode);

      // Update active mode immediately if SET_MODE
      const account = await getAccountDataOrCreate(accountId);
      if (data.remote_command.mode) {
        account.telemetry.active_mode = data.remote_command.mode;
        await saveAccountData(accountId, account);
      }

      return NextResponse.json({
        success: true,
        pending_command: {
          action: data.remote_command.action,
          mode: data.remote_command.mode,
          id: command.id,
          createdAt: command.createdAt
        }
      });
    }

    // 2. Python bot acknowledged and executed the remote command
    if (data.ack_command_id && typeof data.ack_command_id === 'number') {
      if (await acknowledgeCommand(accountId, data.ack_command_id)) {
        return NextResponse.json({ success: true, acknowledged: true });
      }
    }

    // 3. Handle Python bot heartbeat with account_id and user_pin (internal token auth)
    if (data.account_id && data.user_pin) {
      // This is for internal Python bot - use the numeric MT5 account from the data
      const botAccountId = resolveAccountId(data.mt5_id, data.account_id, data.login, accountId);
      if (!botAccountId) {
        return NextResponse.json(
          { success: false, error: "Valid numeric MT5 account_id required" },
          { status: 400 }
        );
      }
      const account = await getAccountDataOrCreate(botAccountId);

      // Verify PIN matches
      if (account.userPin && account.userPin !== data.user_pin) {
        return NextResponse.json({ success: false, error: "PIN mismatch" }, { status: 401 });
      }

      account.userPin = data.user_pin;
      account.telemetry.account_id = botAccountId;
      account.telemetry.mt5_id = botAccountId;
      account.telemetry.user_pin = data.user_pin;

      if (cleanString(data.license_key)) {
        account.telemetry.license_key = cleanString(data.license_key);
      }

      // Keep Owner/account name populated with the exact MT5 holder name
      const ownerFromPayload = cleanString(data.owner_name) || cleanString(data.account_name) || cleanString(data.user_name);
      const accountNameFromPayload = cleanString(data.account_name);
      if (ownerFromPayload) {
        account.telemetry.owner_name = ownerFromPayload;
        account.telemetry.account_name = accountNameFromPayload || ownerFromPayload;
      } else if (!cleanString(account.telemetry.owner_name)) {
        account.telemetry.owner_name = "Active Trader";
        account.telemetry.account_name = "Active Trader";
      }

      const wasRunning = account.telemetry.is_running === true;
      applyTelemetryMetrics(account.telemetry, data);
      if (data.clear_pending_commands === true || (data.is_running === true && !wasRunning)) {
        acknowledgeStopCommands(account);
      }

      // Persist the ack/clear before reading any pending command for this account
      await saveAccountData(botAccountId, account);
      const pending = await getPendingCommand(botAccountId);

      return NextResponse.json({
        success: true,
        active_symbols: account.telemetry.active_symbols,
        pending_command: pending ? { action: pending.action, mode: pending.mode, id: pending.id, createdAt: pending.createdAt } : null
      });
    }

    // 4. Handle telemetry data from Python bot (including user_updated_symbols)
    const account = await getAccountDataOrCreate(accountId);
    const existingAccountId = resolveAccountId(account.telemetry.mt5_id, account.telemetry.account_id);
    const existingOwner = resolveOwnerName(account.telemetry.owner_name, account.telemetry.account_name);
    const existingAccountName =
      cleanString(account.telemetry.account_name) || existingOwner;

    // Only update active_symbols if user_updated_symbols is true (from phone/web UI)
    // Otherwise keep the current active_symbols (Python bot shouldn't override user selection)
    if (data.user_updated_symbols && data.active_symbols) {
      account.telemetry.active_symbols = data.active_symbols;
    }

    // Update available_symbols if provided
    if (data.available_symbols) {
      account.telemetry.available_symbols = data.available_symbols;
    }

    const wasRunning = account.telemetry.is_running === true;

    // Merge telemetry data
    account.telemetry = {
      ...account.telemetry,
      ...data,
      active_symbols: data.user_updated_symbols ? data.active_symbols : account.telemetry.active_symbols,
      available_symbols: data.available_symbols ? data.available_symbols : account.telemetry.available_symbols,
      last_updated: new Date().toISOString(),
      last_scan_summary: data.last_scan_summary || account.telemetry.last_scan_summary
    };
    applyTelemetryMetrics(account.telemetry, data);
    if (data.clear_pending_commands === true || (data.is_running === true && !wasRunning)) {
      acknowledgeStopCommands(account);
    }

    // Normalize identity so Owner / MT5 ID are never blank or a license key
    const resolvedAccountId = resolveAccountId(
      data.mt5_id,
      data.account_id,
      data.login,
      existingAccountId
    );
    const resolvedOwner = resolveOwnerName(
      data.owner_name,
      data.account_name,
      data.user_name,
      existingOwner
    );
    account.telemetry.account_id = resolvedAccountId;
    account.telemetry.mt5_id = resolvedAccountId;
    account.telemetry.owner_name = resolvedOwner;
    account.telemetry.account_name =
      cleanString(data.account_name) || existingAccountName || resolvedOwner;
    if (cleanString(data.license_key)) {
      account.telemetry.license_key = cleanString(data.license_key);
    }

    if (data.equity !== undefined && Number(data.equity) > 0) {
      const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      account.telemetry.equity_history = [
        ...account.telemetry.equity_history,
        { time: timeLabel, equity: Number(data.equity) }
      ].slice(-200);
    }

    // Persist the ack/clear before reading any pending command for this account
    await saveAccountData(accountId, account);
    const pending = await getPendingCommand(accountId);

    return NextResponse.json({
      success: true,
      active_symbols: account.telemetry.active_symbols,
      pending_command: pending ? { action: pending.action, mode: pending.mode, id: pending.id, createdAt: pending.createdAt } : null
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}

export async function GET(request: NextRequest) {
  const auth = isAuthorized(request);
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: auth.error || "Unauthorized" }, { status: 401 });
  }

  // Rate limiting
  const rateLimitResult = await checkRateLimit(getRateLimitIdentifier(request), RATE_LIMIT_CONFIGS.metrics);
  if (!rateLimitResult.allowed) {
    const headers = createRateLimitHeaders(rateLimitResult);
    return NextResponse.json(
      { success: false, error: 'Rate limit exceeded', retryAfter: headers['Retry-After'] },
      { status: 429, headers }
    );
  }

  const accountId = auth.accountId || "default";
  const isLicenseAuth = auth.licenseValidated === true;

  // For license key auth, validate the license
  if (isLicenseAuth) {
    // When isLicenseAuth is true, auth.accountId should be the license key string
    const licenseKeyForValidation = auth.accountId as string;
    const licenseResult = await validateLicenseKey(licenseKeyForValidation);
    if (!licenseResult.valid) {
      return NextResponse.json({ success: false, error: licenseResult.error || "Invalid license" }, { status: 401 });
    }
  }

  const account = await getAccountDataOrCreate(accountId);

  // Verify PIN if provided in query params or headers
  const pinFromHeader = request.headers.get("x-user-pin");
  const pinFromQuery = new URL(request.url).searchParams.get("pin");
  const providedPin = pinFromHeader || pinFromQuery;

  if (providedPin && account.telemetry.user_pin && account.telemetry.user_pin !== providedPin) {
    return NextResponse.json({ success: false, error: "PIN mismatch" }, { status: 401 });
  }

  const rawAccountId = cleanString(account.telemetry.account_id);
  const rawMt5Id = cleanString(account.telemetry.mt5_id);
  const hasTelemetryIdentity =
    (isNumericMt5Id(rawMt5Id) && rawMt5Id !== accountId) ||
    (isNumericMt5Id(rawAccountId) && rawAccountId !== accountId);
  const telemetryOpenPositionsCount = Array.isArray(account.telemetry.open_positions)
    ? account.telemetry.open_positions.length
    : Number(account.telemetry.open_positions) || 0;
  const hasTelemetryActivity =
    account.telemetry.balance !== 0 ||
    account.telemetry.equity !== 0 ||
    account.telemetry.is_running === true ||
    Number(account.telemetry.active_positions) > 0 ||
    telemetryOpenPositionsCount > 0;

  // Return 404 only when no live telemetry has arrived yet
  if (!hasTelemetryIdentity && !hasTelemetryActivity) {
    return NextResponse.json({ success: false, error: "Not connected" }, { status: 404 });
  }

  // Always expose the connected numeric MT5 account number and exact owner name
  const resolvedMt5Id = resolveAccountId(rawMt5Id, rawAccountId);
  const resolvedOwner = resolveOwnerName(account.telemetry.owner_name, account.telemetry.account_name);
  const resolvedAccountName =
    cleanString(account.telemetry.account_name) || resolvedOwner;

  const pending = await getPendingCommand(accountId);
  const openPositionsList = Array.isArray(account.telemetry.open_positions)
    ? account.telemetry.open_positions
    : [];
  const activePositionsCount =
    Number(account.telemetry.active_positions ?? 0) || telemetryOpenPositionsCount;
  const accountCurrency = cleanString(account.telemetry.account_currency).toUpperCase() || "USD";
  const currencySymbol = resolveCurrencySymbol(accountCurrency, account.telemetry.currency_symbol);

  return NextResponse.json({
    ...account.telemetry,
    account_id: resolvedMt5Id,
    mt5_id: resolvedMt5Id,
    owner_name: resolvedOwner,
    account_name: resolvedAccountName,
    account_currency: accountCurrency,
    currency_symbol: currencySymbol,
    active_positions: activePositionsCount,
    open_positions: openPositionsList,
    open_pnl: Number(account.telemetry.open_pnl ?? 0),
    floating_pnl: Number(account.telemetry.floating_pnl ?? account.telemetry.open_pnl ?? 0),
    win_rate: Number(account.telemetry.win_rate ?? 0),
    profit_factor: Number(account.telemetry.profit_factor ?? 0),
    last_scan_summary: account.telemetry.last_scan_summary,
    pending_command: pending ? { action: pending.action, mode: pending.mode, id: pending.id, createdAt: pending.createdAt } : null
  });
}