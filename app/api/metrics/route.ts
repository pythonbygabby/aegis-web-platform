import { NextRequest, NextResponse } from 'next/server';
import { redis, getJSON, setJSON } from '@/lib/redis';

const DEFAULT_SELECTED = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"];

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
interface Telemetry {
  account_id: string;
  owner_name: string;
  balance: number;
  equity: number;
  open_pnl: number;
  open_positions: number;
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

// Default telemetry structure
function createDefaultTelemetry(accountId: string): Telemetry {
  return {
    account_id: accountId,
    owner_name: "Active Trader",
    balance: 0.0,
    equity: 0.0,
    open_pnl: 0.0,
    open_positions: 0,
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
  };
}

// Get or create account data from Redis
async function getAccountDataOrCreate(accountId: string): Promise<AccountData> {
  const key = `${ACCOUNT_KEY_PREFIX}${accountId}`;
  const existing = await getJSON<AccountData>(key);

  if (existing) {
    // Ensure all required fields exist (for backward compatibility)
    const defaults = createDefaultTelemetry(accountId);
    return {
      telemetry: { ...defaults, ...existing.telemetry },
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
  return account.pendingCommands.find(c => !c.acknowledged) || null;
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

function isAuthorized(request: Request): { authorized: boolean; accountId?: string; error?: string } {
  // Check if API_SECRET is configured
  if (!API_SECRET) {
    return { authorized: false, error: "AEGIS_SECRET_TOKEN environment variable is not set" };
  }

  const authHeader = request.headers.get("x-aegis-token") || new URL(request.url).searchParams.get("token");
  const pin = request.headers.get("x-user-pin");

  if (!pin) {
    return { authorized: false, error: "Missing x-user-pin header" };
  }

  const token = request.headers.get("x-aegis-token") || new URL(request.url).searchParams.get("token");

  if (!token) {
    return { authorized: false, error: "Missing x-aegis-token" };
  }

  // Verify token matches API_SECRET
  if (token !== API_SECRET) {
    return { authorized: false, error: "Invalid token" };
  }

  return { authorized: true, accountId: token };
}

export async function POST(request: NextRequest) {
  const auth = isAuthorized(request);
  if (!auth.authorized) {
    return NextResponse.json({ success: false, error: auth.error || "Unauthorized" }, { status: 401 });
  }

  const accountId = auth.accountId || "default";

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
          id: command.id
        }
      });
    }

    // 2. Python bot acknowledged and executed the remote command
    if (data.ack_command_id && typeof data.ack_command_id === 'number') {
      if (await acknowledgeCommand(accountId, data.ack_command_id)) {
        return NextResponse.json({ success: true, acknowledged: true });
      }
    }

    // 3. Handle Python bot heartbeat with account_id and user_pin
    if (data.account_id && data.user_pin) {
      const account = await getAccountDataOrCreate(data.account_id);

      // Verify PIN matches
      if (account.userPin && account.userPin !== data.user_pin) {
        return NextResponse.json({ success: false, error: "PIN mismatch" }, { status: 401 });
      }

      account.userPin = data.user_pin;
      account.telemetry.account_id = data.account_id;
      account.telemetry.user_pin = data.user_pin;

      // Return any pending command for this account
      const pending = await getPendingCommand(accountId);
      await saveAccountData(data.account_id, account);

      return NextResponse.json({
        success: true,
        active_symbols: account.telemetry.active_symbols,
        pending_command: pending ? { action: pending.action, mode: pending.mode, id: pending.id } : null
      });
    }

    // 4. Handle telemetry data from Python bot (including user_updated_symbols)
    const account = await getAccountDataOrCreate(accountId);

    // Only update active_symbols if user_updated_symbols is true (from phone/web UI)
    // Otherwise keep the current active_symbols (Python bot shouldn't override user selection)
    if (data.user_updated_symbols && data.active_symbols) {
      account.telemetry.active_symbols = data.active_symbols;
    }

    // Update available_symbols if provided
    if (data.available_symbols) {
      account.telemetry.available_symbols = data.available_symbols;
    }

    // Merge telemetry data
    account.telemetry = {
      ...account.telemetry,
      ...data,
      active_symbols: data.user_updated_symbols ? data.active_symbols : account.telemetry.active_symbols,
      available_symbols: data.available_symbols ? data.available_symbols : account.telemetry.available_symbols,
      last_updated: new Date().toISOString()
    };

    if (data.equity !== undefined && Number(data.equity) > 0) {
      const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      account.telemetry.equity_history = [
        ...account.telemetry.equity_history,
        { time: timeLabel, equity: Number(data.equity) }
      ].slice(-200);
    }

    // Return current pending command for the Python bot to poll
    const pending = await getPendingCommand(accountId);

    await saveAccountData(accountId, account);

    return NextResponse.json({
      success: true,
      active_symbols: account.telemetry.active_symbols,
      pending_command: pending ? { action: pending.action, mode: pending.mode, id: pending.id } : null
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

  const accountId = auth.accountId || "default";
  const account = await getAccountDataOrCreate(accountId);

  // Verify PIN if provided in query params or headers
  const pinFromHeader = request.headers.get("x-user-pin");
  const pinFromQuery = new URL(request.url).searchParams.get("pin");
  const providedPin = pinFromHeader || pinFromQuery;

  if (providedPin && account.telemetry.user_pin && account.telemetry.user_pin !== providedPin) {
    return NextResponse.json({ success: false, error: "PIN mismatch" }, { status: 401 });
  }

  // Return 404 if not yet connected (no MT5 data yet)
  if (account.telemetry.account_id === "Waiting for MT5..." || account.telemetry.balance === 0) {
    return NextResponse.json({ success: false, error: "Not connected" }, { status: 404 });
  }

  const pending = await getPendingCommand(accountId);

  return NextResponse.json({
    ...account.telemetry,
    pending_command: pending ? { action: pending.action, mode: pending.mode, id: pending.id } : null
  });
}