require("dotenv").config();

const env = {
  host: process.env.HOST || "localhost",
  port: Number(process.env.PORT || 5000),
  db: {
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
    database: process.env.PGDATABASE,
    host: process.env.PGHOST,
    port: Number(process.env.PGPORT || 5432),
  },
  accessTokenKey: process.env.ACCESS_TOKEN_KEY,
  refreshTokenKey: process.env.REFRESH_TOKEN_KEY,
};

module.exports = env;
