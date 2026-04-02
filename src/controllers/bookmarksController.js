const pool = require("../config/db");
const HttpError = require("../utils/httpError");
const { serializeValue } = require("../utils/serializer");

async function createBookmark(req, res, next) {
  try {
    const result = await pool.query(
      "INSERT INTO bookmarks (user_id, job_id) VALUES ($1, $2) RETURNING *",
      [req.auth.id, req.params.jobId],
    );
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
    return res.json({ status: "success", message: "Deleted" });
  } catch (error) {
    return next(error);
  }
}

async function listMyBookmarks(req, res, next) {
  try {
    const result = await pool.query("SELECT * FROM bookmarks WHERE user_id = $1 ORDER BY id DESC", [
      req.auth.id,
    ]);
    return res.json({
      status: "success",
      data: { bookmarks: serializeValue(result.rows) },
    });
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
