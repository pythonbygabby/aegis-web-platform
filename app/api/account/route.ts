/**
 * Account Deletion Endpoint
 *
 * DELETE /api/account
 * Authenticated by valid license_key + account_id, purges user telemetry and unlinks account.
 */

import { NextRequest, NextResponse } from 'next/server';
import { redis, getJSON } from '@/lib/redis';
import { validateLicenseKey, getLicenseByEmail } from '@/lib/licenses';
import { checkRateLimit, createRateLimitHeaders, getRateLimitIdentifier, RATE_LIMIT_CONFIGS } from '@/lib/rate-limit';

export async function DELETE(request: NextRequest) {
  // Rate limiting - stricter for account deletion
  const rateLimitResult = await checkRateLimit(getRateLimitIdentifier(request), {
    maxRequests: 5,
    windowSeconds: 300, // 5 minutes
    keyPrefix: 'ratelimit:account-delete',
  });
  if (!rateLimitResult.allowed) {
    const headers = createRateLimitHeaders(rateLimitResult);
    return NextResponse.json(
      { success: false, error: 'Rate limit exceeded', retryAfter: headers['Retry-After'] },
      { status: 429, headers }
    );
  }

  try {
    const searchParams = request.nextUrl.searchParams;
    const licenseKey = searchParams.get('license_key') || request.headers.get('x-license-key');
    const accountId = searchParams.get('account_id') || request.headers.get('x-account-id');
    const pin = searchParams.get('pin') || request.headers.get('x-user-pin');

    // Validate required parameters
    if (!licenseKey || !accountId || !pin) {
      return NextResponse.json(
        { success: false, error: 'Missing required parameters: license_key, account_id, pin' },
        { status: 400 }
      );
    }

    // Validate license
    const licenseResult = await validateLicenseKey(licenseKey.toUpperCase());
    if (!licenseResult.valid) {
      return NextResponse.json(
        { success: false, error: licenseResult.error || 'Invalid license' },
        { status: 401 }
      );
    }

    const license = licenseResult.license!;

    // Verify license is bound to this account
    if (license.accountId && license.accountId !== accountId) {
      return NextResponse.json(
        { success: false, error: 'License not bound to this account' },
        { status: 403 }
      );
    }

    // Verify PIN matches stored PIN
    const accountKey = `account:${accountId}`;
    const accountData = await getJSON<{ userPin?: string }>(accountKey);
    if (!accountData || !accountData.userPin || accountData.userPin !== pin) {
      return NextResponse.json(
        { success: false, error: 'Invalid PIN' },
        { status: 401 }
      );
    }

    // Delete account data from Redis
    const keysToDelete = [
      accountKey,
      `email:${license.email.toLowerCase()}`,
      `license:${license.key}`,
    ];

    if (license.reference) {
      keysToDelete.push(`ref:${license.reference}`);
    }

    // Delete all related keys
    for (const key of keysToDelete) {
      await redis.del(key);
    }

    console.log(`[ACCOUNT_DELETE] Account ${accountId} deleted for license ${license.key} (${license.email})`);

    return NextResponse.json({
      success: true,
      message: 'Account and associated data permanently deleted',
      deletedKeys: keysToDelete.length,
    });

  } catch (err: any) {
    console.error('[ACCOUNT_DELETE] Error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Internal server error' },
      { status: 500 }
    );
  }
}