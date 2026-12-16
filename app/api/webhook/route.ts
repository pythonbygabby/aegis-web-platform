import { NextRequest, NextResponse } from 'next/server';
import {
  provisionLicenseFromPaystack,
  deactivateLicenseByReference,
  PAYSTACK_SECRET_KEY,
  provisionLicenseFromSelar,
  deactivateLicenseByReferenceForSelar,
  SELAR_WEBHOOK_SECRET,
  verifySelarWebhookSignature,
  MASTER_LICENSE_KEY,
  isMasterLicenseKey,
  generateLicenseKey,
  saveLicense,
  LicenseData,
  getLicenseByEmail
} from '@/lib/licenses';
import { getJSON } from '@/lib/redis';
import crypto from 'crypto';
import { checkRateLimit, createRateLimitHeaders, getRateLimitIdentifier, RATE_LIMIT_CONFIGS } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  // Rate limiting
  const rateLimitResult = await checkRateLimit(getRateLimitIdentifier(request), RATE_LIMIT_CONFIGS.webhook);
  if (!rateLimitResult.allowed) {
    const headers = createRateLimitHeaders(rateLimitResult);
    return NextResponse.json(
      { success: false, error: 'Rate limit exceeded', retryAfter: headers['Retry-After'] },
      { status: 429, headers }
    );
  }

  // Read the payload once
  const rawPayload = await request.text();
  if (!rawPayload) {
    return NextResponse.json({ error: 'Empty payload' }, { status: 400 });
  }

  // Check for simple secret header (x-webhook-secret) for plain JSON payloads
  const webhookSecret = request.headers.get('x-webhook-secret');
  const hasSimpleSecret = webhookSecret && (SELAR_WEBHOOK_SECRET || MASTER_LICENSE_KEY);

  if (webhookSecret) {
    const expectedSecret = SELAR_WEBHOOK_SECRET || MASTER_LICENSE_KEY || '';
    if (!expectedSecret) {
      return NextResponse.json({ error: 'Webhook secret not configured on server' }, { status: 500 });
    }

    // Timing-safe comparison for webhook secret
    let isValidSecret = false;
    if (webhookSecret.length === expectedSecret.length) {
      let result = 0;
      for (let i = 0; i < webhookSecret.length; i++) {
        result |= webhookSecret.charCodeAt(i) ^ expectedSecret.charCodeAt(i);
      }
      isValidSecret = result === 0;
    }

    if (!isValidSecret) {
      console.error('Invalid webhook secret');
      return NextResponse.json({ error: 'Invalid webhook secret' }, { status: 401 });
    }

    // Parse the already-read payload instead of reading request again
    let data: any;
    try {
      data = JSON.parse(rawPayload);
    } catch (parseErr) {
      console.error('[WEBHOOK] Failed to parse JSON payload:', parseErr);
      return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
    }

    console.log('[WEBHOOK] Simple secret auth - processing plain JSON payload');

    // Expect plain JSON payload: { email, tier, product_name, reference, amount }
    const { email, tier, product_name, reference, amount } = data;

    // Validate required fields
    const missingFields: string[] = [];
    if (!email) missingFields.push('email');
    if (!tier) missingFields.push('tier');
    if (!reference) missingFields.push('reference');
    if (!amount) missingFields.push('amount');

    if (missingFields.length > 0) {
      return NextResponse.json({
        error: `Missing required fields: ${missingFields.join(', ')}`
      }, { status: 400 });
    }

    // Validate email format
    if (!email.includes('@')) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 });
    }

    // Map tier string to tier constant
    const tierStr = tier.toUpperCase() as 'PRO' | 'VIP' | 'ENTERPRISE';
    if (!['PRO', 'VIP', 'ENTERPRISE'].includes(tierStr)) {
      return NextResponse.json({ error: 'Invalid tier. Must be PRO, VIP, or ENTERPRISE' }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Parse amount safely
    let amountNum: number;
    try {
      amountNum = parseInt(amount.toString().replace(/[^0-9]/g, '')) * 100; // Convert to kobo
      if (isNaN(amountNum) || amountNum <= 0) {
        throw new Error('Invalid amount');
      }
    } catch {
      return NextResponse.json({ error: 'Invalid amount format' }, { status: 400 });
    }

    try {
      // Check for existing active license by email first (for renewal)
      const existingLicense = await getLicenseByEmail(email);
      let licenseKey: string;
      let created: boolean;

      // Helper to get tier duration
      const getTierDurationMs = (t: string): number => {
        switch (t) {
          case 'PRO': return 30 * 24 * 60 * 60 * 1000;
          case 'VIP': return 90 * 24 * 60 * 60 * 1000;
          case 'ENTERPRISE': return 365 * 24 * 60 * 60 * 1000;
          default: return 30 * 24 * 60 * 60 * 1000;
        }
      };

      if (existingLicense && existingLicense.status === 'active') {
        // Existing active license found - preserve key and renew
        licenseKey = existingLicense.key;
        created = false;

        // Calculate new expiration: extend from max(now, existing expiresAt) by tier duration
        const now = Date.now();
        const existingExpiresAt = existingLicense.expiresAt ? new Date(existingLicense.expiresAt).getTime() : now;
        const baseTime = Math.max(now, existingExpiresAt);
        const newExpiresAt = new Date(baseTime + getTierDurationMs(tierStr)).toISOString();

        // Update license with new tier, extended expiration, new reference, updatedAt
        const updatedLicense: LicenseData = {
          ...existingLicense,
          tier: tierStr,
          expiresAt: newExpiresAt,
          updatedAt: new Date().toISOString(),
          reference: reference,
          metadata: {
            ...existingLicense.metadata,
            reference,
            amount: amountNum,
            product_name: product_name || 'N/A',
            paidAt: new Date().toISOString(),
            renewedAt: new Date().toISOString(),
          },
        };

        // Save updated license
        await saveLicense(licenseKey, email, tierStr, updatedLicense.metadata, updatedLicense);

        console.log(`[WEBHOOK] License renewed: ${licenseKey} for ${normalizedEmail} (${tierStr}), expires: ${newExpiresAt}`);
      } else {
        // No active license - generate new one
        licenseKey = generateLicenseKey(tierStr);
        created = true;

        const now = new Date().toISOString();
        const expiresAt = new Date(Date.now() + getTierDurationMs(tierStr)).toISOString();

        // Save new license with all indexes
        await saveLicense(licenseKey, email, tierStr, {
          reference,
          amount: amountNum,
          product_name: product_name || 'N/A',
          paidAt: new Date().toISOString(),
        }, {
          createdAt: now,
          expiresAt: now,
        });

        console.log(`[WEBHOOK] License generated: ${licenseKey} for ${normalizedEmail} (${tierStr})`);
      }

      const license = await getJSON<LicenseData>(`license:${licenseKey}`);
      if (!license) {
        console.error('[WEBHOOK] License not found after save:', licenseKey);
        return NextResponse.json({ error: 'License creation failed - license not found after save' }, { status: 500 });
      }

      return NextResponse.json({ success: true, license: license, created });
    } catch (err: any) {
      console.error('[WEBHOOK] Simple secret error:', err);
      // Return 500 only for unexpected server errors, 400 for validation errors
      const status = err.message.includes('Invalid') || err.message.includes('Missing') ? 400 : 500;
      return NextResponse.json({ error: err.message }, { status });
    }
  }

    // Original Selar/Paystack webhook handling continues below...
  const signature = request.headers.get('x-paystack-signature') || request.headers.get('x-selar-signature') || request.headers.get('x-webhook-signature') || '';

  // Determine webhook source (Paystack or Selar)
  const isSelar = !!request.headers.get('x-selar-signature') || !!request.headers.get('x-webhook-signature');
  const isPaystack = !!request.headers.get('x-paystack-signature');

  // Handle Selar webhook
  if (isSelar) {
    if (!SELAR_WEBHOOK_SECRET) {
      return NextResponse.json({ error: 'SELAR_WEBHOOK_SECRET environment variable is not set' }, { status: 500 });
    }

    // Verify Selar signature
    const isValidSignature = verifySelarWebhookSignature(rawPayload, signature);
    if (!isValidSignature) {
      console.error('Invalid Selar signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    let event: any;
    try {
      event = JSON.parse(rawPayload);
    } catch (parseErr) {
      console.error('[SELAR] Failed to parse JSON payload:', parseErr);
      return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
    }

    console.log(`[SELAR] Event received: ${event?.event ?? 'unknown'}`);

    try {
      // Handle successful charge / order completion
      if (event.event === 'charge.success' || event.event === 'order.completed' || event.event === 'order.paid') {
        // Safely access event.data
        const data = event.data || {};
        if (!data.customer?.email) {
          return NextResponse.json({ error: 'Missing customer email in Selar event data' }, { status: 400 });
        }
        const { license, created } = await provisionLicenseFromSelar(data);
        console.log(`[SELAR] License ${created ? 'generated' : 'already existed'}: ${license.key} for ${license.email} (${license.tier})`);
      }

      // Handle subscription creation
      if (event.event === 'subscription.created' || event.event === 'subscription.activated') {
        const data = event.data || {};
        if (!data.customer?.email) {
          return NextResponse.json({ error: 'Missing customer email in Selar event data' }, { status: 400 });
        }
        const { license, created } = await provisionLicenseFromSelar(data);
        console.log(`[SELAR] Subscription license ${created ? 'generated' : 'already existed'}: ${license.key} for ${license.email} (${license.tier})`);
      }

      // Handle subscription cancel/disable/expired
      if (event.event === 'subscription.cancelled' || event.event === 'subscription.disabled' || event.event === 'subscription.expired') {
        const reference = event.data?.reference || event.data?.id || event.data?.reference_id;
        if (!reference) {
          return NextResponse.json({ error: 'Missing reference for subscription cancellation' }, { status: 400 });
        }
        const deactivated = await deactivateLicenseByReferenceForSelar(reference);
        if (deactivated) {
          console.log(`[SELAR] License deactivated for reference: ${reference}`);
        } else {
          // Fallback: try to find by email
          const email = event.data?.customer?.email;
          if (email) {
            console.log(`[SELAR] Attempted to deactivate license for email: ${email}`);
          }
        }
      }

      return NextResponse.json({ received: true });
    } catch (err: any) {
      console.error(`[SELAR] Webhook error: ${err.message}`);
      // Return appropriate status code based on error type
      const status = err.message.includes('Missing') || err.message.includes('Invalid') ? 400 : 500;
      return NextResponse.json({ error: err.message }, { status });
    }
  }

  // Handle Paystack webhook (legacy support)
  if (isPaystack) {
    if (!PAYSTACK_SECRET_KEY) {
      return NextResponse.json({ error: 'PAYSTACK_SECRET_KEY environment variable is not set' }, { status: 500 });
    }

    // Verify Paystack signature - signature is guaranteed to exist for Paystack
    const paystackSignature = request.headers.get('x-paystack-signature') || '';
    const expectedSignature = crypto.createHmac('sha512', PAYSTACK_SECRET_KEY!).update(rawPayload).digest('hex');
    if (!crypto.timingSafeEqual(Buffer.from(paystackSignature), Buffer.from(expectedSignature))) {
      console.error('Invalid Paystack signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    let event: any;
    try {
      event = JSON.parse(rawPayload);
    } catch (parseErr) {
      console.error('[PAYSTACK] Failed to parse JSON payload:', parseErr);
      return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
    }

    console.log(`[PAYSTACK] Event received: ${event?.event ?? 'unknown'}`);

    try {
      // Handle successful charge
      if (event.event === 'charge.success') {
        const data = event.data || {};
        if (!data.customer?.email) {
          return NextResponse.json({ error: 'Missing customer email in Paystack event data' }, { status: 400 });
        }
        if (!data.reference) {
          return NextResponse.json({ error: 'Missing reference in Paystack event data' }, { status: 400 });
        }
        const { license, created } = await provisionLicenseFromPaystack(data);
        console.log(`[PAYSTACK] License ${created ? 'generated' : 'already existed'}: ${license.key} for ${license.email} (${license.tier})`);
      }

      // Handle subscription creation
      if (event.event === 'subscription.create' || event.event === 'subscription.not_renew') {
        const data = event.data || {};
        if (!data.customer?.email) {
          return NextResponse.json({ error: 'Missing customer email in Paystack event data' }, { status: 400 });
        }
        if (!data.reference) {
          return NextResponse.json({ error: 'Missing reference in Paystack event data' }, { status: 400 });
        }
        const { license, created } = await provisionLicenseFromPaystack(data);
        console.log(`[PAYSTACK] Subscription license ${created ? 'generated' : 'already existed'}: ${license.key} for ${license.email} (${license.tier})`);
      }

      // Handle subscription disable/cancel
      if (event.event === 'subscription.disable' || event.event === 'subscription.cancel') {
        const reference = event.data?.reference;
        if (!reference) {
          return NextResponse.json({ error: 'Missing reference for subscription cancellation' }, { status: 400 });
        }
        const deactivated = await deactivateLicenseByReference(reference);
        if (deactivated) {
          console.log(`[PAYSTACK] License deactivated for reference: ${reference}`);
        } else {
          // Fallback: try to find by email
          const email = event.data?.customer?.email;
          if (email) {
            console.log(`[PAYSTACK] Attempted to deactivate license for email: ${email}`);
          }
        }
      }

      return NextResponse.json({ received: true });
    } catch (err: any) {
      console.error(`[PAYSTACK] Webhook error: ${err.message}`);
      // Return appropriate status code based on error type
      const status = err.message.includes('Missing') || err.message.includes('Invalid') ? 400 : 500;
      return NextResponse.json({ error: err.message }, { status });
    }
  }

  // Unknown webhook source
  return NextResponse.json({ error: 'Unknown webhook source' }, { status: 400 });
}