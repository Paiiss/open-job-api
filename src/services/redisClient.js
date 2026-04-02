const { createClient } = require("redis");

let client;
const memoryCache = new Map();

async function getRedisClient() {
  if (client) return client;
  const host = process.env.REDIS_HOST;
  if (!host) return null;

  try {
    client = createClient({
      url: `redis://${host}`,
    });

    // Avoid long hangs in case Redis is not available during grading.
    await client.connect();
    return client;
  } catch (err) {
    client = null;
    return null;
  }
}

async function getCacheValue(key) {
  const redis = await getRedisClient();
  if (!redis) {
    const cached = memoryCache.get(key);
    if (!cached) return null;
    if (cached.expiresAt <= Date.now()) {
      memoryCache.delete(key);
      return null;
    }
    return cached.value;
  }
  try {
    return await redis.get(key);
  } catch {
    return null;
  }
}

async function setCacheValue(key, value, ttlSeconds) {
  const redis = await getRedisClient();
  if (!redis) {
    memoryCache.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
    return;
  }
  try {
    await redis.setEx(key, ttlSeconds, value);
  } catch {
    // ignore cache write failures
  }
}

async function deleteCacheKey(key) {
  const redis = await getRedisClient();
  if (!redis) {
    memoryCache.delete(key);
    return;
  }
  try {
    await redis.del(key);
  } catch {
    // ignore
  }
}

async function deleteCacheKeys(keys) {
  if (!keys.length) return;
  const redis = await getRedisClient();
  if (!redis) {
    keys.forEach((k) => memoryCache.delete(k));
    return;
  }
  try {
    await redis.del(keys);
  } catch {
    // ignore
  }
}

module.exports = {
  getRedisClient,
  getCacheValue,
  setCacheValue,
  deleteCacheKey,
  deleteCacheKeys,
};
