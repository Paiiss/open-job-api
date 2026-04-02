require("dotenv").config();

module.exports = {
  migrationFileLanguage: "js",
  migrationsTable: "pgmigrations",
  dir: "migrations",
  databaseUrl: `postgres://${process.env.PGUSER}:${process.env.PGPASSWORD}@${process.env.PGHOST}:${process.env.PGPORT}/${process.env.PGDATABASE}`,
};
