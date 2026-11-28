import { NextResponse } from 'next/server';
import Stripe from 'stripe';

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!;

function getStripeClient() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error('STRIPE_SECRET_KEY environment variable is not set');
  }
  return new Stripe(secretKey, {
    apiVersion: '2026-11-18.endive',
  });
}

export async function POST(request: Request) {
  let stripe: Stripe;
  try {
    stripe = getStripeClient();
  } catch (err: any) {
    console.error(`❌ Stripe configuration error: ${err.message}`);
    return new NextResponse(`Stripe not configured: ${err.message}`, { status: 500 });
  }

  const body = await request.text();
  const sig = request.headers.get('stripe-signature')!;

  let event: Stripe.Event;

  try {
    // Cryptographically verify the transaction originated from Stripe's servers safely
    event = stripe.webhooks.constructEvent(body, sig, endpointSecret);
  } catch (err: any) {
    console.error(`❌ Webhook security validation failure: ${err.message}`);
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }

  // 1. Handle Successful Checkout Transactions completed events
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const customerEmail = session.customer_details?.email;
    const paymentIntentId = session.payment_intent as string;

    console.log(`🏆 SUBSCRIPTION VERIFIED: ${customerEmail} completed transaction ${paymentIntentId}`);

    // =========================================================================
    // 2. COMMERCIAL BACKEND INTEGRATION PLACEHOLDER NODE
    // =========================================================================
    // This is the point where you ping your central cloud database (e.g. Supabase):
    // await supabase.from('users').update({ status: 'ACTIVE' }).eq('email', customerEmail);
    //
    // Then you execute an automated transactional mail notification service:
    // await sendOneTimeLoginPasscode(customerEmail);
    // =========================================================================
  }

  return NextResponse.json({ received: true });
}