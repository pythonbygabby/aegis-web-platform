/**
 * Upstash Redis REST Client with In-Memory Fallback
 * ================================================
 * Zero-dependency Redis client using Upstash REST API via fetch().
 * Automatically falls back to in-memory Map if env vars are not configured.
 */

const UPSTASH_REDIS_REST_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_REDIS_REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

// In-memory fallback store
const memoryStore = new Map<string, { value: string; expiry: number }>();

// Check if Upstash is configured
const isUpstashConfigured = Boolean(UPSTASH_REDIS_REST_URL && UPSTASH_REDIS_REST_TOKEN);

if (!isUpstashConfigured) {
  console.warn('[REDIS] Upstash env vars not configured - using in-memory fallback');
}

/**
 * Make a request to Upstash Redis REST API
 */
async function upstashRequest(command: string[]): Promise<any> {
  if (!isUpstashConfigured) {
    throw new Error('Upstash not configured');
  }

  const response = await fetch(UPSTASH_REDIS_REST_URL!, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${UPSTASH_REDIS_REST_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Upstash request failed: ${response.status} - ${error}`);
  }

  return response.json();
}

/**
 * Redis-like interface with automatic fallback
 */
export const redis = {
  /**
   * Get a value by key
   */
  async get(key: string): Promise<string | null> {
    if (isUpstashConfigured) {
      try {
        const result = await upstashRequest(['GET', key]);
        return result.result;
      } catch (error) {
        console.error('[REDIS] GET failed, falling back to memory:', error);
      }
    }

    // In-memory fallback
    const entry = memoryStore.get(key);
    if (!entry) return null;
    if (entry.expiry && Date.now() > entry.expiry) {
      memoryStore.delete(key);
      return null;
    }
    return entry.value;
  },

  /**
   * Set a value with optional TTL (in seconds)
   */
  async set(key: string, value: string, ttlSeconds?: number): Promise<'OK'> {
    if (isUpstashConfigured) {
      try {
        if (ttlSeconds) {
          await upstashRequest(['SET', key, value, 'EX', ttlSeconds.toString()]);
        } else {
          await upstashRequest(['SET', key, value]);
        }
        return 'OK';
      } catch (error) {
        console.error('[REDIS] SET failed, falling back to memory:', error);
      }
    }

    // In-memory fallback
    memoryStore.set(key, {
      value,
      expiry: ttlSeconds ? Date.now() + ttlSeconds * 1000 : 0,
    });
    return 'OK';
  },

  /**
   * Delete a key
   */
  async del(key: string): Promise<number> {
    if (isUpstashConfigured) {
      try {
        const result = await upstashRequest(['DEL', key]);
        return result.result || 0;
      } catch (error) {
        console.error('[REDIS] DEL failed, falling back to memory:', error);
      }
    }

    // In-memory fallback
    const existed = memoryStore.has(key);
    memoryStore.delete(key);
    return existed ? 1 : 0;
  },

  /**
   * Check if key exists
   */
  async exists(key: string): Promise<boolean> {
    if (isUpstashConfigured) {
      try {
        const result = await upstashRequest(['EXISTS', key]);
        return (result.result || 0) > 0;
      } catch (error) {
        console.error('[REDIS] EXISTS failed, falling back to memory:', error);
      }
    }

    // In-memory fallback
    const entry = memoryStore.get(key);
    if (!entry) return false;
    if (entry.expiry && Date.now() > entry.expiry) {
      memoryStore.delete(key);
      return false;
    }
    return true;
  },

  /**
   * Set expiry on a key (in seconds)
   */
  async expire(key: string, ttlSeconds: number): Promise<boolean> {
    if (isUpstashConfigured) {
      try {
        const result = await upstashRequest(['EXPIRE', key, ttlSeconds.toString()]);
        return (result.result || 0) > 0;
      } catch (error) {
        console.error('[REDIS] EXPIRE failed, falling back to memory:', error);
      }
    }

    // In-memory fallback
    const entry = memoryStore.get(key);
    if (!entry) return false;
    entry.expiry = Date.now() + ttlSeconds * 1000;
    return true;
  },

  /**
   * Get TTL of a key (in seconds)
   */
  async ttl(key: string): Promise<number> {
    if (isUpstashConfigured) {
      try {
        const result = await upstashRequest(['TTL', key]);
        return result.result || -2;
      } catch (error) {
        console.error('[REDIS] TTL failed, falling back to memory:', error);
      }
    }

    // In-memory fallback
    const entry = memoryStore.get(key);
    if (!entry) return -2;
    if (entry.expiry === 0) return -1;
    const remaining = Math.ceil((entry.expiry - Date.now()) / 1000);
    return remaining > 0 ? remaining : -2;
  },

  /**
   * Increment a numeric value
   */
  async incr(key: string): Promise<number> {
    if (isUpstashConfigured) {
      try {
        const result = await upstashRequest(['INCR', key]);
        return result.result || 0;
      } catch (error) {
        console.error('[REDIS] INCR failed, falling back to memory:', error);
      }
    }

    // In-memory fallback
    const current = parseInt(memoryStore.get(key)?.value || '0', 10);
    const next = current + 1;
    memoryStore.set(key, { value: next.toString(), expiry: 0 });
    return next;
  },

  /**
   * Hash operations - HSET
   */
  async hset(key: string, field: string, value: string): Promise<number> {
    if (isUpstashConfigured) {
      try {
        const result = await upstashRequest(['HSET', key, field, value]);
        return result.result || 0;
      } catch (error) {
        console.error('[REDIS] HSET failed, falling back to memory:', error);
      }
    }

    // In-memory fallback (store as JSON)
    const hashKey = `hash:${key}`;
    const hash = JSON.parse(memoryStore.get(hashKey)?.value || '{}');
    const isNew = !(field in hash);
    hash[field] = value;
    memoryStore.set(hashKey, { value: JSON.stringify(hash), expiry: 0 });
    return isNew ? 1 : 0;
  },

  /**
   * Hash operations - HGET
   */
  async hget(key: string, field: string): Promise<string | null> {
    if (isUpstashConfigured) {
      try {
        const result = await upstashRequest(['HGET', key, field]);
        return result.result;
      } catch (error) {
        console.error('[REDIS] HGET failed, falling back to memory:', error);
      }
    }

    // In-memory fallback
    const hashKey = `hash:${key}`;
    const hash = JSON.parse(memoryStore.get(hashKey)?.value || '{}');
    return hash[field] || null;
  },

  /**
   * Hash operations - HGETALL
   */
  async hgetall(key: string): Promise<Record<string, string>> {
    if (isUpstashConfigured) {
      try {
        const result = await upstashRequest(['HGETALL', key]);
        // Upstash returns array of [field, value, field, value...]
        const arr = result.result || [];
        const obj: Record<string, string> = {};
        for (let i = 0; i < arr.length; i += 2) {
          obj[arr[i]] = arr[i + 1];
        }
        return obj;
      } catch (error) {
        console.error('[REDIS] HGETALL failed, falling back to memory:', error);
      }
    }

    // In-memory fallback
    const hashKey = `hash:${key}`;
    return JSON.parse(memoryStore.get(hashKey)?.value || '{}');
  },

  /**
   * Hash operations - HDEL
   */
  async hdel(key: string, ...fields: string[]): Promise<number> {
    if (isUpstashConfigured) {
      try {
        const result = await upstashRequest(['HDEL', key, ...fields]);
        return result.result || 0;
      } catch (error) {
        console.error('[REDIS] HDEL failed, falling back to memory:', error);
      }
    }

    // In-memory fallback
    const hashKey = `hash:${key}`;
    const hash = JSON.parse(memoryStore.get(hashKey)?.value || '{}');
    let count = 0;
    for (const field of fields) {
      if (field in hash) {
        delete hash[field];
        count++;
      }
    }
    memoryStore.set(hashKey, { value: JSON.stringify(hash), expiry: 0 });
    return count;
  },

  /**
   * List operations - LPUSH
   */
  async lpush(key: string, ...values: string[]): Promise<number> {
    if (isUpstashConfigured) {
      try {
        const result = await upstashRequest(['LPUSH', key, ...values]);
        return result.result || 0;
      } catch (error) {
        console.error('[REDIS] LPUSH failed, falling back to memory:', error);
      }
    }

    // In-memory fallback
    const listKey = `list:${key}`;
    const list = JSON.parse(memoryStore.get(listKey)?.value || '[]');
    list.unshift(...values);
    memoryStore.set(listKey, { value: JSON.stringify(list), expiry: 0 });
    return list.length;
  },

  /**
   * List operations - LRANGE
   */
  async lrange(key: string, start: number, stop: number): Promise<string[]> {
    if (isUpstashConfigured) {
      try {
        const result = await upstashRequest(['LRANGE', key, start.toString(), stop.toString()]);
        return result.result || [];
      } catch (error) {
        console.error('[REDIS] LRANGE failed, falling back to memory:', error);
      }
    }

    // In-memory fallback
    const listKey = `list:${key}`;
    const list = JSON.parse(memoryStore.get(listKey)?.value || '[]');
    if (stop === -1) return list.slice(start);
    return list.slice(start, stop + 1);
  },

  /**
   * List operations - LTRIM
   */
  async ltrim(key: string, start: number, stop: number): Promise<'OK'> {
    if (isUpstashConfigured) {
      try {
        await upstashRequest(['LTRIM', key, start.toString(), stop.toString()]);
        return 'OK';
      } catch (error) {
        console.error('[REDIS] LTRIM failed, falling back to memory:', error);
      }
    }

    // In-memory fallback
    const listKey = `list:${key}`;
    const list = JSON.parse(memoryStore.get(listKey)?.value || '[]');
    const trimmed = stop === -1 ? list.slice(start) : list.slice(start, stop + 1);
    memoryStore.set(listKey, { value: JSON.stringify(trimmed), expiry: 0 });
    return 'OK';
  },

  /**
   * Ping to check connection
   */
  async ping(): Promise<boolean> {
    if (isUpstashConfigured) {
      try {
        const result = await upstashRequest(['PING']);
        return result.result === 'PONG';
      } catch (error) {
        console.error('[REDIS] PING failed:', error);
        return false;
      }
    }
    return true; // In-memory always works
  },

  /**
   * Check if using Upstash or fallback
   */
  isUsingUpstash(): boolean {
    return isUpstashConfigured;
  },
};

/**
 * Helper to store JSON objects
 */
export async function setJSON(key: string, value: any, ttlSeconds?: number): Promise<'OK'> {
  return redis.set(key, JSON.stringify(value), ttlSeconds);
}

/**
 * Helper to get JSON objects
 */
export async function getJSON<T>(key: string): Promise<T | null> {
  const value = await redis.get(key);
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}