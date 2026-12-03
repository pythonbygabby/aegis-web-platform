/**
 * Health Check Endpoint
 *
 * GET /api/health
 * Returns system health status for load balancers and uptime monitoring.
 */

import { NextRequest, NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

export async function GET(request: NextRequest) {
  const checks = {
    redis: false,
    nvidia: false,
    paystack: false,
    selar: false,
  };

  // Check Redis/Upstash connectivity
  try {
    checks.redis = await redis.ping();
  } catch (error) {
    console.error('[HEALTH] Redis check failed:', error);
    checks.redis = false;
  }

  // Check NVIDIA API key is configured
  checks.nvidia = Boolean(process.env.NVIDIA_API_KEY);

  // Check Paystack secret key is configured
  checks.paystack = Boolean(process.env.PAYSTACK_SECRET_KEY);

  // Check Selar webhook secret is configured
  checks.selar = Boolean(process.env.SELAR_WEBHOOK_SECRET);

  // Health requires Redis, NVIDIA, and either Selar or Paystack
  const allHealthy = checks.redis && checks.nvidia && (checks.selar || checks.paystack);

  return NextResponse.json(
    {
      status: allHealthy ? 'ok' : 'degraded',
      checks,
      timestamp: new Date().toISOString(),
    },
    { status: allHealthy ? 200 : 503 }
  );
}