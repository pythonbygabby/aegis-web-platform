import { NextRequest, NextResponse } from 'next/server';
import { getJSON, setJSON } from '@/lib/redis';
import {
  validateLicenseKey,
  getLicenseByEmail,
  getLicenseByReference,
  provisionLicenseFromPaystack,
  isMasterLicenseKey,
  normalizeEmail
} from '@/lib/licenses';
import { checkRateLimit, createRateLimitHeaders, getRateLimitIdentifier, RATE_LIMIT_CONFIGS } from '@/lib/rate-limit';
import { createHmac } from 'crypto';

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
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

function signLicenseResponse(license: LicenseData, timestamp: string): string {
  const payload = `${license.key}:${license.accountId || ''}:${license.tier}:${timestamp}`;
  return createHmac('sha256', SERVER_SIGNING_SECRET).update(payload).digest('hex');
}

export async function GET(request: NextRequest) {
  // Rate limiting
  const rateLimitResult = await checkRateLimit(getRateLimitIdentifier(request), RATE_LIMIT_CONFIGS.license);
  if (!rateLimitResult.allowed) {
    const headers = createRateLimitHeaders(rateLimitResult);
    return NextResponse.json(
      { success: false, error: 'Rate limit exceeded', retryAfter: headers['Retry-After'] },
      { status: 429, headers }
    );
  }

  const searchParams = request.nextUrl.searchParams;
  const email = searchParams.get('email');
  const reference = searchParams.get('reference');
  const key = searchParams.get('key');

  // If key is provided, validate it directly
  if (key) {
    const result = await validateLicenseKey(key.toUpperCase());
    if (!result.valid) {
      return NextResponse.json({ success: false, error: result.error }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      license: result.license
    });
  }

  // If email is provided, return license for that email (normalized)
  if (email) {
    const normalizedEmail = normalizeEmail(email);
    const license = await getLicenseByEmail(normalizedEmail);
    if (!license) {
      return NextResponse.json({ success: false, error: 'No license found for this email' }, { status: 404 });
    }

    const result = await validateLicenseKey(license.key);
    if (!result.valid) {
      return NextResponse.json({ success: false, error: result.error }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      license: result.license
    });
  }

  // If reference is provided, verify via Paystack API
  if (reference) {
    if (!process.env.PAYSTACK_SECRET_KEY) {
      return NextResponse.json({
        success: false,
        error: 'Paystack integration not configured'
      }, { status: 500 });
    }

    try {
      // First check if reference was already processed (idempotency)
      const existingByRef = await getLicenseByReference(reference);
      if (existingByRef) {
        console.log(`[LICENSE] Reference ${reference} already processed, returning existing license`);
        return NextResponse.json({
          success: true,
          license: existingByRef
        });
      }

      // Verify with Paystack API
      const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[LICENSE] Paystack verification failed: ${response.status} - ${errorText}`);
        return NextResponse.json({
          success: false,
          error: 'Failed to verify reference with Paystack'
        }, { status: 502 });
      }

      const paystackData = await response.json();

      if (!paystackData.status || paystackData.data?.status !== 'success') {
        return NextResponse.json({
          success: false,
          error: 'Transaction not successful or not found'
        }, { status: 404 });
      }

      // Provision license from Paystack data (handles idempotency)
      const { license, created } = await provisionLicenseFromPaystack(paystackData.data);

      console.log(`[LICENSE] License ${created ? 'created' : 'retrieved'} via reference: ${license.key}`);

      return NextResponse.json({
        success: true,
        license,
        created
      });
    } catch (err: any) {
      console.error(`[LICENSE] Reference verification error: ${err.message}`);
      return NextResponse.json({
        success: false,
        error: err.message || 'Reference verification failed'
      }, { status: 500 });
    }
  }

  return NextResponse.json({
    success: false,
    error: 'Provide email, key, or reference parameter'
  }, { status: 400 });
}

export async function POST(request: NextRequest) {
  // Rate limiting
  const rateLimitResult = await checkRateLimit(getRateLimitIdentifier(request), RATE_LIMIT_CONFIGS.license);
  if (!rateLimitResult.allowed) {
    const headers = createRateLimitHeaders(rateLimitResult);
    return NextResponse.json(
      { success: false, error: 'Rate limit exceeded', retryAfter: headers['Retry-After'] },
      { status: 429, headers }
    );
  }

  try {
    const body = await request.json();

    // Accept both 'key' and 'license_key' for compatibility
    const licenseKey = (body.key || body.license_key || "").trim();
    // Accept both 'account_id' and 'accountId' for compatibility
    const accountId = String(body.account_id || body.accountId || "PRE_CHECK").trim();

    if (!licenseKey || !accountId) {
      const timestamp = Date.now().toString();
      const errorLicense: LicenseData = { key: '', email: '', tier: '', status: 'inactive', createdAt: new Date().toISOString(), metadata: {}, accountId: '' };
      return NextResponse.json({
        success: false,
        error: 'Missing key or account_id',
        server_timestamp: timestamp,
        session_signature: signLicenseResponse(errorLicense, timestamp)
      }, { status: 400 });
    }

    // Master license key bypass (timing-safe comparison)
    if (isMasterLicenseKey(licenseKey)) {
      const timestamp = Date.now().toString();
      const license: LicenseData = { key: 'MASTER', email: '', tier: 'MASTER', status: 'active', createdAt: new Date().toISOString(), metadata: {}, accountId: accountId };
      return NextResponse.json({
        success: true,
        license: license,
        bypass: true,
        server_timestamp: timestamp,
        session_signature: signLicenseResponse(license, timestamp)
      });
    }

    // Validate license key
    const result = await validateLicenseKey(licenseKey.toUpperCase());
    if (!result.valid) {
      const timestamp = Date.now().toString();
      const errorLicense: LicenseData = { key: licenseKey, email: '', tier: 'NONE', status: 'inactive', createdAt: new Date().toISOString(), metadata: {}, accountId: accountId };
      return NextResponse.json({
        success: false,
        error: result.error,
        server_timestamp: timestamp,
        session_signature: signLicenseResponse(errorLicense, timestamp)
      }, { status: 401 });
    }

    const license = result.license!;

    // If accountId is PRE_CHECK, validate without binding
    if (accountId === "PRE_CHECK") {
      const timestamp = Date.now().toString();
      return NextResponse.json({
        success: true,
        license: {
          key: license.key,
          tier: license.tier,
          status: license.status
        },
        server_timestamp: timestamp,
        session_signature: signLicenseResponse(license, timestamp)
      });
    }

    // Check if license is already bound to another account
    if (license.accountId && license.accountId !== accountId) {
      const timestamp = Date.now().toString();
      return NextResponse.json({
        success: false,
        error: 'License already bound to another account',
        server_timestamp: timestamp,
        session_signature: signLicenseResponse(license, timestamp)
      }, { status: 409 });
    }

    // Bind license to account
    license.accountId = accountId;
    await setJSON(`license:${license.key}`, license);

    const timestamp = Date.now().toString();
    return NextResponse.json({
      success: true,
      license: {
        key: license.key,
        tier: license.tier,
        status: license.status
      },
      server_timestamp: timestamp,
      session_signature: signLicenseResponse(license, timestamp)
    });
  } catch (err: any) {
    console.error(`[LICENSE] Validation error: ${err.message}`);
    const timestamp = Date.now().toString();
    const errorLicense: LicenseData = { key: '', email: '', tier: 'ERROR', status: 'inactive', createdAt: new Date().toISOString(), metadata: {}, accountId: '' };
    return NextResponse.json({
      success: false,
      error: err.message || 'Internal server error',
      server_timestamp: timestamp,
      session_signature: signLicenseResponse(errorLicense, timestamp)
    }, { status: 500 });
  }
}