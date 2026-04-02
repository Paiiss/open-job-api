const pool = require("../config/db");
const { serializeValue } = require("../utils/serializer");

async function profile(req, res, next) {
  try {
    const result = await pool.query(
      "SELECT id, full_name, email, role, created_at FROM users WHERE id = $1",
      [req.auth.id],
    );
    const user = result.rows[0];
    return res.json({
      status: "success",
      data: serializeValue({
        id: user.id,
        name: user.full_name,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
      }),
    });
  } catch (error) {
    return next(error);
  }
}

async function myApplications(req, res, next) {
  try {
    const result = await pool.query(
      "SELECT * FROM applications WHERE user_id = $1 ORDER BY id DESC",
      [req.auth.id],
    );
    return res.json({ status: "success", data: { applications: serializeValue(result.rows) } });
  } catch (error) {
    return next(error);
  }
}

async function myBookmarks(req, res, next) {
  try {
    const result = await pool.query(
      "SELECT b.*, j.title FROM bookmarks b JOIN jobs j ON j.id = b.job_id WHERE b.user_id = $1 ORDER BY b.id DESC",
      [req.auth.id],
    );
    return res.json({ status: "success", data: { bookmarks: serializeValue(result.rows) } });
  } catch (error) {
    return next(error);
  }
}

module.exports = { profile, myApplications, myBookmarks };
