import { NextRequest, NextResponse } from 'next/server';
import { redis, setJSON, getJSON } from '@/lib/redis';
import crypto from 'crypto';

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

// License key format: AEGIS-{TIER}-{XXXX}-{XXXX}
// Tier: PRO, VIP, ENTERPRISE (based on amount/plan)
function generateLicenseKey(tier: 'PRO' | 'VIP' | 'ENTERPRISE' = 'PRO'): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const randomPart1 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  const randomPart2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `AEGIS-${tier}-${randomPart1}-${randomPart2}`;
}

function determineTier(amount: number): 'PRO' | 'VIP' | 'ENTERPRISE' {
  // Amount is in kobo (Nigerian currency) - 100 kobo = 1 NGN
  // Adjust thresholds as needed for your pricing
  if (amount >= 5000000) { // 50,000 NGN+
    return 'ENTERPRISE';
  } else if (amount >= 1000000) { // 10,000 NGN+
    return 'VIP';
  }
  return 'PRO';
}

async function saveLicense(key: string, email: string, tier: string, metadata: any) {
  const licenseData = {
    key,
    email,
    tier,
    status: 'active',
    createdAt: new Date().toISOString(),
    metadata,
  };
  await setJSON(`license:${key}`, licenseData);
  await setJSON(`email:${email}`, { key, tier, status: 'active' });
}

async function deactivateLicense(key: string) {
  const existing = await getJSON<{ key: string; email: string; tier: string }>(`license:${key}`);
  if (existing) {
    await setJSON(`license:${key}`, { ...existing, status: 'inactive' });
    await setJSON(`email:${existing.email}`, { key: existing.key, tier: existing.tier, status: 'inactive' });
  }
}

function verifyPaystackSignature(payload: string, signature: string): boolean {
  const expectedSignature = crypto
    .createHmac('sha512', PAYSTACK_SECRET_KEY!)
    .update(payload)
    .digest('hex');
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
}

export async function POST(request: NextRequest) {
  // Check if PAYSTACK_SECRET_KEY is configured
  if (!PAYSTACK_SECRET_KEY) {
    return NextResponse.json({ error: 'PAYSTACK_SECRET_KEY environment variable is not set' }, { status: 500 });
  }

  const signature = request.headers.get('x-paystack-signature');
  const payload = await request.text();

  if (!signature) {
    console.error('Missing x-paystack-signature header');
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  // Verify Paystack signature
  if (!verifyPaystackSignature(payload, signature)) {
    console.error('Invalid Paystack signature');
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  try {
    const event = JSON.parse(payload);
    console.log(`[PAYSTACK] Event received: ${event.event}`);

    // Handle successful charge
    if (event.event === 'charge.success') {
      const data = event.data;
      const email = data.customer?.email;
      const amount = data.amount; // in kobo
      const reference = data.reference;
      const plan = data.plan || data.metadata?.plan;

      if (!email) {
        console.error('No customer email in charge.success');
        return NextResponse.json({ error: 'No customer email' }, { status: 400 });
      }

      const tier = determineTier(amount);
      const licenseKey = generateLicenseKey(tier);

      await saveLicense(licenseKey, email, tier, {
        reference,
        amount,
        plan,
        paidAt: data.paid_at,
        channel: data.channel,
      });

      console.log(`[PAYSTACK] License generated: ${licenseKey} for ${email} (${tier})`);
    }

    // Handle subscription creation
    if (event.event === 'subscription.create' || event.event === 'subscription.not_renew') {
      const data = event.data;
      const email = data.customer?.email;
      const planCode = data.plan?.plan_code;
      const amount = data.plan?.amount; // in kobo

      if (!email) {
        console.error('No customer email in subscription event');
        return NextResponse.json({ error: 'No customer email' }, { status: 400 });
      }

      const tier = determineTier(amount || 0);
      const licenseKey = generateLicenseKey(tier);

      await saveLicense(licenseKey, email, tier, {
        planCode,
        subscriptionCode: data.subscription_code,
        nextPaymentDate: data.next_payment_date,
      });

      console.log(`[PAYSTACK] Subscription license generated: ${licenseKey} for ${email} (${tier})`);
    }

    // Handle subscription disable/cancel
    if (event.event === 'subscription.disable' || event.event === 'subscription.cancel') {
      const data = event.data;
      const email = data.customer?.email;

      if (!email) {
        console.error('No customer email in subscription disable');
        return NextResponse.json({ error: 'No customer email' }, { status: 400 });
      }

      // Find license by email and deactivate
      const emailData = await getJSON<{ key: string }>(`email:${email}`);
      if (emailData?.key) {
        await deactivateLicense(emailData.key);
        console.log(`[PAYSTACK] License deactivated for ${email}`);
      }
    }

    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error(`[PAYSTACK] Webhook error: ${err.message}`);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}