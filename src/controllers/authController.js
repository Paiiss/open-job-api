const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const env = require("../config/env");
const HttpError = require("../utils/httpError");

function createAccessToken(id) {
  return jwt.sign({ id }, env.accessTokenKey, { expiresIn: "3h" });
}

function createRefreshToken(id) {
  return jwt.sign({ id }, env.refreshTokenKey);
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const userResult = await pool.query("SELECT id, password_hash FROM users WHERE email = $1", [
      email,
    ]);
    if (!userResult.rowCount) return next(new HttpError(401, "Invalid credentials"));

    const user = userResult.rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return next(new HttpError(401, "Invalid credentials"));

    const accessToken = createAccessToken(user.id);
    const refreshToken = createRefreshToken(user.id);

    await pool.query("INSERT INTO authentications (token, user_id) VALUES ($1, $2)", [
      refreshToken,
      user.id,
    ]);

    return res.status(200).json({ status: "success", data: { accessToken, refreshToken } });
  } catch (error) {
    return next(error);
  }
}

async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    const tokenResult = await pool.query("SELECT user_id FROM authentications WHERE token = $1", [
      refreshToken,
    ]);
    if (!tokenResult.rowCount) return next(new HttpError(400, "Refresh token is not registered"));

    let payload;
    try {
      payload = jwt.verify(refreshToken, env.refreshTokenKey);
    } catch (error) {
      return next(new HttpError(400, "Invalid refresh token"));
    }

    const accessToken = createAccessToken(payload.id);
    return res.json({ status: "success", data: { accessToken } });
  } catch (error) {
    return next(error);
  }
}

async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;
    const result = await pool.query("DELETE FROM authentications WHERE token = $1 RETURNING id", [
      refreshToken,
    ]);
    if (!result.rowCount) return next(new HttpError(400, "Refresh token is not found"));
    return res.json({ status: "success", message: "Logged out" });
  } catch (error) {
    return next(error);
  }
}

module.exports = { login, refresh, logout };
