import { NextRequest, NextResponse } from 'next/server';
import { redis, getJSON, setJSON } from '@/lib/redis';

const MASTER_ACCOUNT_ID = '10012924517';

interface LicenseData {
  key: string;
  email: string;
  tier: string;
  status: 'active' | 'inactive';
  createdAt: string;
  metadata: any;
  accountId?: string;
}

async function validateLicenseKey(key: string): Promise<{ valid: boolean; license?: LicenseData; error?: string }> {
  const license = await getJSON<LicenseData>(`license:${key}`);

  if (!license) {
    return { valid: false, error: 'License key not found' };
  }

  if (license.status !== 'active') {
    return { valid: false, error: 'License is inactive or expired' };
  }

  return { valid: true, license };
}

export async function GET(request: NextRequest) {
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

  // If email is provided, return license for that email
  if (email) {
    const emailData = await getJSON<{ key: string; tier: string; status: string }>(`email:${email}`);
    if (!emailData?.key) {
      return NextResponse.json({ success: false, error: 'No license found for this email' }, { status: 404 });
    }

    const result = await validateLicenseKey(emailData.key);
    if (!result.valid) {
      return NextResponse.json({ success: false, error: result.error }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      license: result.license
    });
  }

  // If reference is provided, verify via Paystack (placeholder - would need actual Paystack API call)
  if (reference) {
    // In production, you would call Paystack's /transaction/verify/:reference endpoint
    // For now, return a placeholder
    return NextResponse.json({
      success: false,
      error: 'Reference verification requires Paystack API integration'
    }, { status: 501 });
  }

  return NextResponse.json({
    success: false,
    error: 'Provide email, key, or reference parameter'
  }, { status: 400 });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { key, account_id } = body;

    if (!key || !account_id) {
      return NextResponse.json({
        success: false,
        error: 'Missing key or account_id'
      }, { status: 400 });
    }

    // Master account bypass
    if (account_id === MASTER_ACCOUNT_ID) {
      return NextResponse.json({
        success: true,
        license: { key: 'MASTER', tier: 'ENTERPRISE', status: 'active' },
        bypass: true
      });
    }

    // Validate license key
    const result = await validateLicenseKey(key.toUpperCase());
    if (!result.valid) {
      return NextResponse.json({ success: false, error: result.error }, { status: 401 });
    }

    const license = result.license!;

    // Check if license is already bound to another account
    if (license.accountId && license.accountId !== account_id) {
      return NextResponse.json({
        success: false,
        error: 'License already bound to another account'
      }, { status: 409 });
    }

    // Bind license to account
    license.accountId = account_id;
    await setJSON(`license:${license.key}`, license);

    return NextResponse.json({
      success: true,
      license: {
        key: license.key,
        tier: license.tier,
        status: license.status
      }
    });
  } catch (err: any) {
    console.error(`[LICENSE] Validation error: ${err.message}`);
    return NextResponse.json({
      success: false,
      error: err.message || 'Internal server error'
    }, { status: 500 });
  }
}