import { getRedis } from "../config/redis.js";

export async function cacheGet(key) {
  try {
    const redis = getRedis();
    if (!redis) return null;
    const value = await redis.get(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.warn("Redis cache read skipped:", error.message);
    return null;
  }
}
export async function cacheSet(key, value, ttlSeconds = 300) {
  try {
    const redis = getRedis();
    if (redis) await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
  } catch (error) { console.warn("Redis cache write skipped:", error.message); }
}
export async function cacheDelete(key) {
  try {
    const redis = getRedis();
    if (redis) await redis.del(key);
  } catch (error) { console.warn("Redis cache invalidation skipped:", error.message); }
}
export async function checkRateLimit(key, limit, windowSeconds) {
  try {
    const redis = getRedis();
    if (!redis) return { allowed: true, remaining: limit, skipped: true };
    const script = `
      local current = redis.call('INCR', KEYS[1])
      if current == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
      local ttl = redis.call('TTL', KEYS[1])
      return {current, ttl}
    `;
    const [count, ttl] = await redis.eval(script, 1, key, windowSeconds);
    return { allowed: Number(count) <= limit, remaining: Math.max(0, limit - Number(count)), retryAfter: Number(ttl), skipped: false };
  } catch (error) {
    console.warn("Redis rate limit skipped:", error.message);
    return { allowed: true, remaining: limit, skipped: true };
  }
}
