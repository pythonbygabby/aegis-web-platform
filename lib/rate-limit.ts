/**
 * Upstash Redis-backed Rate Limiter with In-Memory Fallback
 *
 * Provides sliding window rate limiting using Redis INCR + EXPIRE.
 * Falls back to in-memory Map if Upstash is not configured.
 */

import { redis } from './redis';

export interface RateLimitConfig {
  /** Maximum requests allowed in the window */
  maxRequests: number;
  /** Time window in seconds */
  windowSeconds: number;
  /** Prefix for Redis keys */
  keyPrefix?: string;
}

export interface RateLimitResult {
  /** Whether the request is allowed */
  allowed: boolean;
  /** Remaining requests in current window */
  remaining: number;
  /** Unix timestamp when the window resets */
  resetTime: number;
  /** Total limit for the window */
  limit: number;
}

/**
 * In-memory fallback store for rate limiting
 */
const memoryRateLimitStore = new Map<string, { count: number; resetTime: number }>();

/**
 * Clean up expired entries from memory store
 */
function cleanupMemoryStore(): void {
  const now = Date.now();
  for (const [key, value] of memoryRateLimitStore.entries()) {
    if (value.resetTime < now) {
      memoryRateLimitStore.delete(key);
    }
  }
}

// Run cleanup every minute
if (typeof setInterval !== 'undefined') {
  setInterval(cleanupMemoryStore, 60_000);
}

/**
 * Check and increment rate limit for a given key
 *
 * @param identifier - Unique identifier (e.g., license key, IP, account ID)
 * @param config - Rate limit configuration
 * @returns Rate limit result with allowed status and metadata
 */
export async function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  const { maxRequests, windowSeconds, keyPrefix = 'ratelimit' } = config;
  const redisKey = `${keyPrefix}:${identifier}`;
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const resetTime = Math.ceil((now + windowMs) / 1000);

  // Try Upstash Redis first
  if (redis.isUsingUpstash()) {
    try {
      const current = await redis.incr(redisKey);

      // Set expiry on first request
      if (current === 1) {
        await redis.expire(redisKey, windowSeconds);
      }

      const remaining = Math.max(0, maxRequests - current);
      const allowed = current <= maxRequests;

      return {
        allowed,
        remaining,
        resetTime,
        limit: maxRequests,
      };
    } catch (error) {
      console.error('[RATE_LIMIT] Redis error, falling back to memory:', error);
      // Fall through to in-memory fallback
    }
  }

  // In-memory fallback
  const entry = memoryRateLimitStore.get(redisKey);

  if (!entry || entry.resetTime < now) {
    // New window
    memoryRateLimitStore.set(redisKey, {
      count: 1,
      resetTime,
    });
    return {
      allowed: true,
      remaining: maxRequests - 1,
      resetTime,
      limit: maxRequests,
    };
  }

  // Existing window
  entry.count += 1;
  const remaining = Math.max(0, maxRequests - entry.count);
  const allowed = entry.count <= maxRequests;

  return {
    allowed,
    remaining,
    resetTime: entry.resetTime,
    limit: maxRequests,
  };
}

/**
 * Create rate limit headers for response
 */
export function createRateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    'X-RateLimit-Limit': result.limit.toString(),
    'X-RateLimit-Remaining': result.remaining.toString(),
    'X-RateLimit-Reset': result.resetTime.toString(),
    'Retry-After': Math.max(1, result.resetTime - Math.floor(Date.now() / 1000)).toString(),
  };
}

/**
 * Middleware helper to extract identifier from request
 * Priority: license key > account ID > IP address
 */
export function getRateLimitIdentifier(request: Request): string {
  // Check for license key in headers
  const licenseKey = request.headers.get('x-license-key');
  if (licenseKey) {
    return `license:${licenseKey}`;
  }

  // Check for account ID in headers
  const accountId = request.headers.get('x-account-id');
  if (accountId) {
    return `account:${accountId}`;
  }

  // Fall back to IP address
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() :
             request.headers.get('x-real-ip') ||
             'unknown';
  return `ip:${ip}`;
}

/**
 * Predefined rate limit configs for different endpoints
 */
export const RATE_LIMIT_CONFIGS = {
  // AI Analysis - expensive NVIDIA API calls
  analyze: {
    maxRequests: 120,
    windowSeconds: 60,
    keyPrefix: 'ratelimit:analyze',
  } as RateLimitConfig,

  // Metrics telemetry - higher rate for frequent updates
  metrics: {
    maxRequests: 120,
    windowSeconds: 60,
    keyPrefix: 'ratelimit:metrics',
  } as RateLimitConfig,

  // License operations - stricter to prevent brute force
  license: {
    maxRequests: 30,
    windowSeconds: 60,
    keyPrefix: 'ratelimit:license',
  } as RateLimitConfig,

  // Webhook - allow higher for Paystack retries
  webhook: {
    maxRequests: 200,
    windowSeconds: 60,
    keyPrefix: 'ratelimit:webhook',
  } as RateLimitConfig,
} as const;