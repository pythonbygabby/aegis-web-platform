import { NextRequest, NextResponse } from 'next/server';
import {
  provisionLicenseFromPaystack,
  deactivateLicenseByReference,
  PAYSTACK_SECRET_KEY
} from '@/lib/licenses';
import crypto from 'crypto';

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
  const expectedSignature = crypto.createHmac('sha512', PAYSTACK_SECRET_KEY!).update(payload).digest('hex');
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
    console.error('Invalid Paystack signature');
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  try {
    const event = JSON.parse(payload);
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
          // This would need additional logic in the shared helper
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