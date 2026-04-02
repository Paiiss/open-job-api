const jwt = require("jsonwebtoken");
const env = require("../config/env");
const HttpError = require("../utils/httpError");

function auth(req, res, next) {
  const authorization = req.headers.authorization;
  if (!authorization) return next(new HttpError(401, "Missing authentication"));

  const [type, token] = authorization.split(" ");
  if (type !== "Bearer" || !token) return next(new HttpError(401, "Invalid auth header"));

  try {
    const payload = jwt.verify(token, env.accessTokenKey);
    req.auth = { id: payload.id };
    return next();
  } catch (error) {
    return next(new HttpError(401, "Invalid access token"));
  }
}

module.exports = auth;
