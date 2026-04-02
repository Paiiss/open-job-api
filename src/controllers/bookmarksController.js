const pool = require("../config/db");
const HttpError = require("../utils/httpError");
const { serializeValue } = require("../utils/serializer");
const {
  getJsonFromCache,
  setJsonToCache,
  invalidateBookmarksForUser,
} = require("../services/cache");
const { bookmarksKey } = require("../services/cacheKeys");

async function createBookmark(req, res, next) {
  try {
    const result = await pool.query(
      "INSERT INTO bookmarks (user_id, job_id) VALUES ($1, $2) RETURNING *",
      [req.auth.id, req.params.jobId],
    );
    await invalidateBookmarksForUser(req.auth.id);
    return res.status(201).json({ status: "success", data: serializeValue(result.rows[0]) });
  } catch (error) {
    if (error.code === "23505") return next(new HttpError(409, "Bookmark already exists"));
    return next(error);
  }
}

async function getBookmarkDetail(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return next(new HttpError(404, "Bookmark not found"));
    const result = await pool.query("SELECT * FROM bookmarks WHERE id = $1 AND job_id = $2", [
      id,
      req.params.jobId,
    ]);
    if (!result.rowCount) return next(new HttpError(404, "Bookmark not found"));
    return res.json({
      status: "success",
      data: serializeValue(result.rows[0]),
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteBookmark(req, res, next) {
  try {
    const result = await pool.query(
      "DELETE FROM bookmarks WHERE user_id = $1 AND job_id = $2 RETURNING id",
      [req.auth.id, req.params.jobId],
    );
    if (!result.rowCount) return next(new HttpError(404, "Bookmark not found"));
    await invalidateBookmarksForUser(req.auth.id);
    return res.json({ status: "success", message: "Deleted" });
  } catch (error) {
    return next(error);
  }
}

async function listMyBookmarks(req, res, next) {
  try {
    const cacheKey = bookmarksKey(req.auth.id);
    const cached = await getJsonFromCache(cacheKey);
    if (cached) {
      res.set("X-Data-Source", "cache");
      return res.json(cached);
    }

    const result = await pool.query(
      `SELECT
         b.id,
         b.user_id,
         b.job_id,
         b.created_at,
         j.id AS job_detail_id,
         j.title AS job_title,
         j.description AS job_description,
         j.company_id AS job_company_id,
         j.category_id AS job_category_id,
         j.location AS job_location,
         j.salary_min AS job_salary_min,
         j.salary_max AS job_salary_max,
         j.owner_id AS job_owner_id,
         j.created_at AS job_created_at,
         j.updated_at AS job_updated_at,
         c.name AS company_name,
         cat.name AS category_name,
         c.location AS company_location
       FROM bookmarks b
       JOIN jobs j ON j.id = b.job_id
       JOIN companies c ON c.id = j.company_id
       JOIN categories cat ON cat.id = j.category_id
       WHERE b.user_id = $1
       ORDER BY b.id DESC`,
      [req.auth.id],
    );

    const response = {
      status: "success",
      data: { bookmarks: serializeValue(result.rows) },
    };

    res.set("X-Data-Source", "database");
    setJsonToCache(cacheKey, response).catch(() => {});
    return res.json(response);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createBookmark,
  getBookmarkDetail,
  deleteBookmark,
  listMyBookmarks,
};
