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
  LicenseData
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
      return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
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

    try {
      const data = JSON.parse(await request.text());
      console.log('[WEBHOOK] Simple secret auth - processing plain JSON payload');

      // Expect plain JSON payload: { email, tier, product_name, reference, amount }
      const { email, tier, product_name, reference, amount } = data;

      if (!email || !tier || !reference || !amount) {
        return NextResponse.json({ error: 'Missing required fields: email, tier, product_name, reference, amount' }, { status: 400 });
      }

      // Map tier string to tier constant
      const tierStr = tier.toUpperCase() as 'PRO' | 'VIP' | 'ENTERPRISE';
      if (!['PRO', 'VIP', 'ENTERPRISE'].includes(tier)) {
        return NextResponse.json({ error: 'Invalid tier. Must be PRO, VIP, or ENTERPRISE' }, { status: 400 });
      }

      const licenseKey = generateLicenseKey(tier);
      const normalizedEmail = email.toLowerCase().trim();

      // Save license with all indexes
      await saveLicense(licenseKey, email, tier, {
        reference,
        amount: parseInt(amount.toString().replace(/[^0-9]/g, '')) * 100, // Convert to kobo
        product_name: product_name || 'N/A',
        paidAt: new Date().toISOString(),
      });

      console.log(`[WEBHOOK] License generated: ${licenseKey} for ${normalizedEmail} (${tier})`);

      const license = await getJSON<LicenseData>(`license:${licenseKey}`);
      return NextResponse.json({ success: true, license: license, created: true });
    } catch (err: any) {
      console.error('[WEBHOOK] Simple secret error:', err.message);
      return NextResponse.json({ error: err.message }, { status: 500 });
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

    try {
      const event = JSON.parse(rawPayload);
      console.log(`[SELAR] Event received: ${event.event}`);

      // Handle successful charge / order completion
      if (event.event === 'charge.success' || event.event === 'order.completed' || event.event === 'order.paid') {
        const { license, created } = await provisionLicenseFromSelar(event.data);
        console.log(`[SELAR] License ${created ? 'generated' : 'already existed'}: ${license.key} for ${license.email} (${license.tier})`);
      }

      // Handle subscription creation
      if (event.event === 'subscription.created' || event.event === 'subscription.activated') {
        const { license, created } = await provisionLicenseFromSelar(event.data);
        console.log(`[SELAR] Subscription license ${created ? 'generated' : 'already existed'}: ${license.key} for ${license.email} (${license.tier})`);
      }

      // Handle subscription cancel/disable/expired
      if (event.event === 'subscription.cancelled' || event.event === 'subscription.cancelled' || event.event === 'subscription.expired') {
        const deactivated = await deactivateLicenseByReferenceForSelar(event.data.reference || event.data.id || event.data.reference_id);
        if (deactivated) {
          console.log(`[SELAR] License deactivated for reference: ${event.data.reference || event.data.id || event.data.reference_id}`);
        } else {
          // Fallback: try to find by email
          const email = event.data.customer?.email;
          if (email) {
            console.log(`[SELAR] Attempted to deactivate license for email: ${email}`);
          }
        }
      }

      return NextResponse.json({ received: true });
    } catch (err: any) {
      console.error(`[SELAR] Webhook error: ${err.message}`);
      return NextResponse.json({ error: err.message }, { status: 500 });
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

    try {
      const event = JSON.parse(rawPayload);
      console.log(`[PAYSTACK] Event received: ${event.event}`);

      // Handle successful charge
      if (event.event === 'charge.success') {
        const { license, created } = await provisionLicenseFromPaystack(event.data);
        console.log(`[PAYSTACK] License ${created ? 'generated' : 'already existed'}: ${license.key} for ${license.email} (${license.tier})`);
      }

      // Handle subscription creation
      if (event.event === 'subscription.create' || event.event === 'subscription.not_renew') {
        const { license, created } = await provisionLicenseFromPaystack(event.data);
        console.log(`[PAYSTACK] Subscription license ${created ? 'generated' : 'already existed'}: ${license.key} for ${license.email} (${license.tier})`);
      }

      // Handle subscription disable/cancel
      if (event.event === 'subscription.disable' || event.event === 'subscription.cancel') {
        const deactivated = await deactivateLicenseByReference(event.data.reference);
        if (deactivated) {
          console.log(`[PAYSTACK] License deactivated for reference: ${event.data.reference}`);
        } else {
          // Fallback: try to find by email
          const email = event.data.customer?.email;
          if (email) {
            console.log(`[PAYSTACK] Attempted to deactivate license for email: ${email}`);
          }
        }
      }

      return NextResponse.json({ received: true });
    } catch (err: any) {
      console.error(`[PAYSTACK] Webhook error: ${err.message}`);
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
  }

  // Unknown webhook source
  return NextResponse.json({ error: 'Unknown webhook source' }, { status: 400 });
}