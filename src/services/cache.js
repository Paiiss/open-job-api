const { getCacheValue, setCacheValue, deleteCacheKeys } = require("./redisClient");

const {
  companyDetailKey,
  userDetailKey,
  applicationDetailKey,
  applicationsByUserKey,
  applicationsByJobKey,
  bookmarksKey,
} = require("./cacheKeys");

const DEFAULT_TTL_SECONDS = 60 * 60; // 1 hour

async function getJsonFromCache(key) {
  const raw = await getCacheValue(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function setJsonToCache(key, value, ttlSeconds = DEFAULT_TTL_SECONDS) {
  await setCacheValue(key, JSON.stringify(value), ttlSeconds);
}

async function invalidateCompany(companyId) {
  if (!companyId) return;
  await deleteCacheKeys([companyDetailKey(companyId)]);
}

async function invalidateUser(userId) {
  if (!userId) return;
  await deleteCacheKeys([userDetailKey(userId)]);
}

async function invalidateApplication(applicationId, userId, jobId) {
  const keys = [];
  if (applicationId) keys.push(applicationDetailKey(applicationId));
  if (userId) keys.push(applicationsByUserKey(userId));
  if (jobId) keys.push(applicationsByJobKey(jobId));
  await deleteCacheKeys(keys);
}

async function invalidateApplicationsByUser(userId) {
  if (!userId) return;
  await deleteCacheKeys([applicationsByUserKey(userId)]);
}

async function invalidateApplicationsByJob(jobId) {
  if (!jobId) return;
  await deleteCacheKeys([applicationsByJobKey(jobId)]);
}

async function invalidateBookmarksForUser(userId) {
  if (!userId) return;
  await deleteCacheKeys([bookmarksKey(userId)]);
}

module.exports = {
  DEFAULT_TTL_SECONDS,
  getJsonFromCache,
  setJsonToCache,
  invalidateCompany,
  invalidateUser,
  invalidateApplication,
  invalidateApplicationsByUser,
  invalidateApplicationsByJob,
  invalidateBookmarksForUser,
};
