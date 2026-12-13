import { NextRequest, NextResponse } from 'next/server';
import { redis, getJSON } from '@/lib/redis';
import {
  validateLicenseKey,
  isMasterLicenseKey
} from '@/lib/licenses';
import { checkRateLimit, createRateLimitHeaders, getRateLimitIdentifier, RATE_LIMIT_CONFIGS } from '@/lib/rate-limit';
import { createHmac } from 'crypto';

const API_SECRET = process.env.AEGIS_SECRET_TOKEN;
const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY;
const NVIDIA_BASE_URL = process.env.NVIDIA_BASE_URL || "https://integrate.api.nvidia.com/v1";
const NVIDIA_MODEL = process.env.NVIDIA_MODEL || "nvidia/nemotron-3.5-bolt-e4b";
const NVIDIA_FALLBACK_MODEL = process.env.NVIDIA_FALLBACK_MODEL || "nvidia/nemotron-3.5-lightning-30b-a3b";
const SERVER_SIGNING_SECRET = process.env.SERVER_SIGNING_SECRET || "dev-secret-change-in-production";

interface LicenseData {
  key: string;
  email: string;
  tier: string;
  status: 'active' | 'inactive';
  createdAt: string;
  metadata: any;
  accountId?: string;
}

interface AnalyzeRequest {
  symbol: string;
  signal: {
    action: string;
    entry: number;
    sl: number;
    tp: number;
    lot_size: number;
    confluence_score: number;
    confidence: number;
    score: number;
    mode: string;
  };
  context: {
    h4_trend: string;
    h4_ema_50: number;
    h4_ema_200: number;
    h4_atr: number;
    h1_trend: string;
    h1_ema_50: number;
    h1_ema_200: number;
    h1_structure: string;
    m15_trend: string;
    m15_ema_50: number;
    m15_ema_200: number;
    m5_momentum: string;
    current_price: number;
    spread_pips: number;
    atr_pips: number;
    atr_pct: number;
    account_balance: number;
    daily_pnl_pct: number;
    open_positions: number;
    session: string;
    is_best_session: boolean;
    news_blocked: boolean;
    upcoming_news: any[];
  };
  license_key: string;
  account_id: string;
}

async function validateLicense(key: string): Promise<{ valid: boolean; license?: LicenseData; error?: string }> {
  const license = await getJSON<LicenseData>(`license:${key.toUpperCase()}`);

  if (!license) {
    return { valid: false, error: 'License key not found' };
  }

  if (license.status !== 'active') {
    return { valid: false, error: 'License is inactive or expired' };
  }

  return { valid: true, license };
}

async function verifyLicenseForAnalyze(licenseKey: string, accountId: string): Promise<{ valid: boolean; license?: LicenseData; error?: string }> {
  // Master key bypass
  if (isMasterLicenseKey(licenseKey)) {
    return { valid: true, license: { key: licenseKey, tier: 'MASTER', status: 'active' } as LicenseData };
  }

  const result = await validateLicense(licenseKey.toUpperCase());
  if (!result.valid || !result.license) {
    return { valid: false, error: result.error || 'Invalid license' };
  }

  const license = result.license;

  // Check if license is bound to this account
  if (license.accountId && license.accountId !== accountId) {
    return { valid: false, error: 'License bound to different account' };
  }

  return { valid: true, license };
}

interface AnalyzeRequest {
  symbol: string;
  signal: {
    action: string;
    entry: number;
    sl: number;
    tp: number;
    lot_size: number;
    confluence_score: number;
    confidence: number;
    score: number;
    mode: string;
  };
  context: {
    h4_trend: string;
    h4_ema_50: number;
    h4_ema_200: number;
    h4_atr: number;
    h1_trend: string;
    h1_ema_50: number;
    h1_ema_200: number;
    h1_structure: string;
    m15_trend: string;
    m15_ema_50: number;
    m15_ema_200: number;
    m5_momentum: string;
    current_price: number;
    spread_pips: number;
    atr_pips: number;
    atr_pct: number;
    account_balance: number;
    daily_pnl_pct: number;
    open_positions: number;
    session: string;
    is_best_session: boolean;
    news_blocked: boolean;
    upcoming_news: any[];
  };
}

interface AIAnalysisResult {
  decision: "APPROVE" | "REJECT";
  confidence: number;
  thesis: string;
  risk_factors: string[];
  suggested_sl_pips?: number;
  suggested_tp_pips?: number;
  suggested_lot_size?: number;
  timeframe_analysis?: Record<string, string>;
}

function isAuthorized(request: Request): { authorized: boolean; error?: string; licenseValidated?: boolean; accountId?: string } {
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

function buildPrompt(requestData: AnalyzeRequest): string {
  const { signal, context } = requestData;

  const signalInfo = {
    symbol: requestData.symbol,
    action: signal.action,
    entry: signal.entry,
    sl: signal.sl,
    tp: signal.tp,
    lot_size: signal.lot_size,
    confluence_score: signal.confluence_score,
    confidence: signal.confidence,
  };

  // Pre-calculate values to avoid template literal parsing issues
  const slPips = Math.abs(signalInfo.entry - signalInfo.sl) * 10000;
  const tpPips = Math.abs(signalInfo.tp - signalInfo.entry) * 10000;
  const accountBalanceStr = context.account_balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return `You are an institutional-grade AI trading analyst. Evaluate this trading signal with institutional rigor.

## SIGNAL TO EVALUATE
${JSON.stringify(signalInfo, null, 2)}

## MULTI-TIMEFRAME MARKET CONTEXT

### H4 - Higher Timeframe Trend (Primary Bias)
- Trend: ${context.h4_trend}
- EMA 50: ${context.h4_ema_50.toFixed(5)} | EMA 200: ${context.h4_ema_200.toFixed(5)}
- ATR: ${context.h4_atr.toFixed(5)} (${context.atr_pips.toFixed(1)} pips)

### H1 - Intermediate Structure (Execution Bias)
- Trend: ${context.h1_trend}
- EMA 50: ${context.h1_ema_50.toFixed(5)} | EMA 200: ${context.h1_ema_200.toFixed(5)}
- Market Structure: ${context.h1_structure}

### M15/M5 - Entry Timeframe (Trigger)
- M15 Trend: ${context.m15_trend} | EMA 50: ${context.m15_ema_50.toFixed(5)} | EMA 200: ${context.m15_ema_200.toFixed(5)}
- M5 Momentum: ${context.m5_momentum}

### CURRENT MARKET STATE
- Price: ${context.current_price.toFixed(5)}
- Spread: ${context.spread_pips.toFixed(1)} pips
- ATR: ${context.atr_pips.toFixed(1)} pips (${context.atr_pct.toFixed(2)}% of price)
- Account Balance: \$${accountBalanceStr}
- Daily P&L: ${context.daily_pnl_pct.toFixed(2)}%
- Open Positions: ${context.open_positions}
- Session: ${context.session} ${context.is_best_session ? '(BEST)' : ''}
- News Blocked: ${context.news_blocked}
- Upcoming High-Impact News: ${context.upcoming_news.length} events

### TRADE PARAMETERS
- Action: ${signalInfo.action}
- Entry: ${signalInfo.entry.toFixed(5)}
- SL: ${signalInfo.sl.toFixed(5)} (${slPips.toFixed(0)} pips)
- TP: ${signalInfo.tp.toFixed(5)} (${tpPips.toFixed(0)} pips)
- Lot Size: ${signalInfo.lot_size}
- Confluence Score: ${signalInfo.confluence_score}/100
- Signal Confidence: ${signalInfo.confidence}%

## YOUR TASK
Analyze this trade setup with institutional rigor. Consider:
1. **Trend Alignment**: Does the signal align with H4/H1/M15 trends?
2. **Structure Quality**: Is price action at H1/M15 supporting the direction?
3. **Risk/Reward**: Is SL/TP placement logical given ATR and structure?
4. **Session Quality**: Is this a high-probability session?
5. **News Risk**: Are there conflicting high-impact events?
6. **Spread/ATR Ratio**: Is spread reasonable vs ATR?
7. **Position Sizing**: Is lot size appropriate for account/ATR?

## RESPONSE FORMAT (STRICT JSON ONLY)
{
    "decision": "APPROVE" | "REJECT",
    "confidence": 0-100,
    "thesis": "Concise institutional reasoning (2-3 sentences max)",
    "risk_factors": ["factor1", "factor2", ...],
    "suggested_sl_pips": 20.5,
    "suggested_tp_pips": 30.8,
    "suggested_lot_size": 0.15,
    "timeframe_analysis": {
        "h4": "bullish - price above EMA50/200, higher highs",
        "h1": "bullish - pullback to EMA50, higher low",
        "m15": "bullish - break of structure, momentum up",
        "m5": "bullish - momentum confirming"
    },
    "risk_factors": ["factor1", "factor2"]
}

Respond with ONLY the JSON object. No markdown, no extra text.`;
}

function cleanAIResponse(content: string): string {
  // Strip reasoning tags (<?...?>) - using [\s\S]*? instead of .*? with s flag
  content = content.replace(/<\?[\s\S]*?\?>/g, '');

  // Strip markdown code fences (```json ... ``` or ``` ... ```)
  content = content.replace(/```(?:json)?\s*\n([\s\S]*?)\n```/g, '$1');
  content = content.replace(/^```(?:json)?\s*/, '');
  content = content.replace(/\s*```$/, '');

  return content.trim();
}

async function makeNVIDIARequest(
  prompt: string,
  useFallback: boolean = false
): Promise<{ content: string } | null> {
  if (!NVIDIA_API_KEY) {
    throw new Error('NVIDIA_API_KEY not configured');
  }

  const model = useFallback ? NVIDIA_FALLBACK_MODEL : NVIDIA_MODEL;

  const payload = {
    model,
    messages: [
      {
        role: "system",
        content: "You are an institutional-grade AI trading analyst. Respond ONLY with valid JSON."
      },
      {
        role: "user",
        content: prompt
      }
    ],
    temperature: 0.1,
    max_tokens: 250,
    top_p: 0.9,
    chat_template_kwargs: { enable_thinking: false }
  };

  const response = await fetch(`${NVIDIA_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${NVIDIA_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(6000), // 6 second timeout
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`NVIDIA API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  const message = data.choices?.[0]?.message;

  if (!message) {
    throw new Error('Invalid response from NVIDIA API');
  }

  // Check if content is in reasoning_content field (Nemotron models)
  let rawContent = message.content;
  if (rawContent === null || rawContent === undefined) {
    rawContent = message.reasoning_content;
  }

  if (!rawContent) {
    throw new Error('AI response content is empty');
  }

  return { content: rawContent };
}

export async function POST(request: NextRequest) {
  // Rate limiting
  const rateLimitResult = await checkRateLimit(getRateLimitIdentifier(request), RATE_LIMIT_CONFIGS.analyze);
  if (!rateLimitResult.allowed) {
    const headers = createRateLimitHeaders(rateLimitResult);
    return NextResponse.json(
      { success: false, error: 'Rate limit exceeded', retryAfter: headers['Retry-After'] },
      { status: 429, headers }
    );
  }

  // Parse request body
  let requestData: AnalyzeRequest;
  try {
    requestData = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON payload' }, { status: 400 });
  }

  // Server-enforced license validation - require license_key and account_id in payload
  const { license_key, account_id, symbol, signal, context } = requestData;

  if (!license_key || !account_id) {
    return NextResponse.json({
      success: false,
      error: 'Missing required fields: license_key and account_id are required'
    }, { status: 400 });
  }

  // Validate symbol, signal, context
  if (!symbol || !signal || !context) {
    return NextResponse.json({
      success: false,
      error: "Missing required fields: symbol, signal, context"
    }, { status: 400 });
  }

  // Server-enforced license verification BEFORE calling NVIDIA NIM
  const licenseVerification = await verifyLicenseForAnalyze(license_key.toUpperCase(), account_id);
  if (!licenseVerification.valid || !licenseVerification.license) {
    return NextResponse.json({
      success: false,
      error: licenseVerification.error || 'License validation failed'
    }, { status: 403 });
  }

  const prompt = buildPrompt(requestData);

  // Try primary model first, then fallback
  let response: { content: string } | null = null;
  let error: Error | null = null;

  try {
    response = await makeNVIDIARequest(prompt, false);
  } catch (err: any) {
    error = err;
    console.warn(`[ANALYZE] Primary model failed: ${err.message}, trying fallback...`);

    try {
      response = await makeNVIDIARequest(prompt, true);
    } catch (fallbackErr: any) {
      console.error(`[ANALYZE] Fallback model also failed: ${fallbackErr.message}`);
      return NextResponse.json({
        success: false,
        error: `NVIDIA NIM unavailable: ${fallbackErr.message}`,
        fallback_error: error?.message
      }, { status: 503 });
    }
  }

  if (!response) {
    return NextResponse.json({
      success: false,
      error: "No response from NVIDIA NIM"
    }, { status: 503 });
  }

  // Clean and parse response
  const cleanedContent = cleanAIResponse(response.content);

  if (!cleanedContent) {
    return NextResponse.json({
      success: false,
      error: "AI response content is empty after cleaning"
    }, { status: 500 });
  }

  let resultData: AIAnalysisResult;
  try {
    resultData = JSON.parse(cleanedContent);
  } catch (parseErr: any) {
    console.error(`[ANALYZE] Failed to parse AI response as JSON: ${parseErr.message}`);
    console.error(`[ANALYZE] Raw content: ${response.content}`);
    console.error(`[ANALYZE] Cleaned content: ${cleanedContent}`);
    return NextResponse.json({
      success: false,
      error: `Invalid JSON from AI: ${parseErr.message}`
    }, { status: 500 });
  }

  // Validate required fields in response
  if (!resultData.decision || typeof resultData.confidence !== 'number') {
    return NextResponse.json({
      success: false,
      error: "AI response missing required fields"
    }, { status: 500 });
  }

  // Normalize decision
  resultData.decision = resultData.decision.toUpperCase() as "APPROVE" | "REJECT";

  // Enforce minimum confidence gate (65%)
  const minConfidence = 65.0;
  if (resultData.confidence < minConfidence) {
    resultData.decision = "REJECT";
    resultData.risk_factors = resultData.risk_factors || [];
    resultData.risk_factors.push(`Confidence ${resultData.confidence.toFixed(1)}% below minimum threshold ${minConfidence}%`);
  }

  return NextResponse.json({
    success: true,
    ...resultData
  });
}