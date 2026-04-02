const bcrypt = require("bcrypt");
const pool = require("../config/db");
const HttpError = require("../utils/httpError");
const { serializeValue } = require("../utils/serializer");

async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      "INSERT INTO users (full_name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, full_name, email, role, created_at",
      [name, email, hash, role || "user"],
    );

    const user = result.rows[0];
    const data = serializeValue({
      id: user.id,
      name: user.full_name,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
    });

    res.status(201).json({ status: "success", data });
  } catch (error) {
    if (error.code === "23505") return next(new HttpError(409, "Email already registered"));
    return next(error);
  }
}

async function getUserById(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return next(new HttpError(404, "User not found"));

    const result = await pool.query(
      "SELECT id, full_name, email, role, created_at FROM users WHERE id = $1",
      [id],
    );
    if (!result.rowCount) return next(new HttpError(404, "User not found"));

    const user = result.rows[0];
    const data = serializeValue({
      id: user.id,
      name: user.full_name,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
    });

    return res.json({ status: "success", data });
  } catch (error) {
    return next(error);
  }
}

module.exports = { register, getUserById };
