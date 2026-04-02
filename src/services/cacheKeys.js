function companyDetailKey(companyId) {
  return `openjob:companies:${companyId}`;
}

function userDetailKey(userId) {
  return `openjob:users:${userId}`;
}

function applicationDetailKey(applicationId) {
  return `openjob:applications:${applicationId}`;
}

function applicationsByUserKey(userId) {
  return `openjob:applications:user:${userId}`;
}

function applicationsByJobKey(jobId) {
  return `openjob:applications:job:${jobId}`;
}

function bookmarksKey(userId) {
  return `openjob:bookmarks:${userId}`;
}

module.exports = {
  companyDetailKey,
  userDetailKey,
  applicationDetailKey,
  applicationsByUserKey,
  applicationsByJobKey,
  bookmarksKey,
};
