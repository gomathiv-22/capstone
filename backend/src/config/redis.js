import Redis from "ioredis";
import env from "./env.js";

let redis;
let ready = false;
if (env.REDIS_URL) {
  redis = new Redis(env.REDIS_URL, {
    lazyConnect: true,
    maxRetriesPerRequest: 1,
    retryStrategy: (times) => times > 3 ? null : Math.min(times * 500, 2000)
  });
  redis.on("ready", () => { ready = true; console.log("Redis ready"); });
  redis.on("end", () => { ready = false; });
  redis.on("error", (err) => { ready = false; console.warn("Redis unavailable:", err.message); });
  redis.connect().catch((err) => console.warn("Redis connection skipped:", err.message));
}
export const getRedis = () => ready ? redis : null;
export const isRedisAvailable = () => Boolean(ready && redis);
export const closeRedis = async () => {
  ready = false;
  if (redis) await redis.quit().catch(() => {});
};
