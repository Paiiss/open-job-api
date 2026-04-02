const bcrypt = require("bcrypt");
const pool = require("../config/db");
const HttpError = require("../utils/httpError");
const { serializeValue } = require("../utils/serializer");
const { getJsonFromCache, setJsonToCache, invalidateUser } = require("../services/cache");
const { userDetailKey } = require("../services/cacheKeys");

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
    if (error.code === "23505") return next(new HttpError(400, "Email already registered"));
    return next(error);
  }
}

async function getUserById(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return next(new HttpError(404, "User not found"));

    const cacheKey = userDetailKey(id);
    const cached = await getJsonFromCache(cacheKey);
    if (cached) {
      res.set("X-Data-Source", "cache");
      return res.json(cached);
    }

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

    const response = { status: "success", data };
    res.set("X-Data-Source", "database");
    setJsonToCache(cacheKey, response).catch(() => {});
    return res.json(response);
  } catch (error) {
    return next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return next(new HttpError(404, "User not found"));

    // Optional authorization rule: users can only update their own profile.
    if (req.auth && req.auth.id !== id) return next(new HttpError(403, "Forbidden"));

    const { name, email } = req.body;

    const updates = [];
    const params = [];
    if (name !== undefined) {
      updates.push(`full_name = $${params.length + 1}`);
      params.push(name);
    }
    if (email !== undefined) {
      updates.push(`email = $${params.length + 1}`);
      params.push(email);
    }

    if (!updates.length) return next(new HttpError(400, "No fields to update"));

    params.push(id);
    const result = await pool.query(
      `UPDATE users SET ${updates.join(", ")} WHERE id = $${params.length} RETURNING id, full_name, email, role, created_at`,
      params,
    );

    if (!result.rowCount) return next(new HttpError(404, "User not found"));

    const user = result.rows[0];
    const response = {
      status: "success",
      data: serializeValue({
        id: user.id,
        name: user.full_name,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
      }),
    };

    invalidateUser(id).catch(() => {});
    return res.json(response);
  } catch (error) {
    if (error.code === "23505") return next(new HttpError(409, "Email already registered"));
    return next(error);
  }
}

module.exports = { register, getUserById, updateUser };
