const pool = require("../config/db");
const HttpError = require("../utils/httpError");
const { serializeValue } = require("../utils/serializer");
const {
  getJsonFromCache,
  setJsonToCache,
  invalidateCompany,
  invalidateApplication,
} = require("../services/cache");
const { companyDetailKey, applicationDetailKey } = require("../services/cacheKeys");

function parseId(req) {
  const raw =
    req.params.id ||
    req.params.companyId ||
    req.params.categoryId ||
    req.params.userId ||
    req.params.jobId;
  const parsed = Number(raw);
  return Number.isNaN(parsed) ? null : parsed;
}

function makeCrud({ table, createFields, updateFields, listKey }) {
  return {
    list: async (req, res, next) => {
      try {
        const result = await pool.query(`SELECT * FROM ${table} ORDER BY id DESC`);
        return res.json({ status: "success", data: { [listKey]: serializeValue(result.rows) } });
      } catch (error) {
        return next(error);
      }
    },
    detail: async (req, res, next) => {
      try {
        const id = parseId(req);
        if (id === null) return next(new HttpError(404, `${table} not found`));

        // Advanced caching requirement:
        // - GET /companies/:id
        // - GET /applications/:id
        if (table === "companies" || table === "applications") {
          const key = table === "companies" ? companyDetailKey(id) : applicationDetailKey(id);

          const cached = await getJsonFromCache(key);
          if (cached) {
            res.set("X-Data-Source", "cache");
            return res.json(cached);
          }
        }

        const result = await pool.query(`SELECT * FROM ${table} WHERE id = $1`, [id]);
        if (!result.rowCount) return next(new HttpError(404, `${table} not found`));

        const response = {
          status: "success",
          data: serializeValue(result.rows[0]),
        };

        if (table === "companies" || table === "applications") {
          res.set("X-Data-Source", "database");
          const key = table === "companies" ? companyDetailKey(id) : applicationDetailKey(id);
          setJsonToCache(key, response).catch(() => {});
        }

        return res.json(response);
      } catch (error) {
        return next(error);
      }
    },
    create: async (req, res, next) => {
      try {
        const cols = createFields.join(", ");
        const vals = createFields.map((_, i) => `$${i + 1}`).join(", ");
        const params = createFields.map((f) => req.body[f]);
        const result = await pool.query(
          `INSERT INTO ${table} (${cols}) VALUES (${vals}) RETURNING *`,
          params,
        );
        const row = result.rows[0];

        // Cache invalidation rules
        if (table === "companies") {
          invalidateCompany(row.id).catch(() => {});
        }
        if (table === "applications") {
          invalidateApplication(row.id, row.user_id, row.job_id).catch(() => {});
        }

        return res.status(201).json({
          status: "success",
          data: serializeValue(row),
        });
      } catch (error) {
        return next(error);
      }
    },
    update: async (req, res, next) => {
      try {
        const id = parseId(req);
        if (id === null) return next(new HttpError(404, `${table} not found`));
        const existing = await pool.query(`SELECT * FROM ${table} WHERE id = $1`, [id]);
        if (!existing.rowCount) return next(new HttpError(404, `${table} not found`));
        const row = existing.rows[0];
        const params = updateFields.map((f) => (req.body[f] !== undefined ? req.body[f] : row[f]));
        const sets = updateFields.map((f, i) => `${f} = $${i + 1}`).join(", ");
        params.push(id);
        const result = await pool.query(
          `UPDATE ${table} SET ${sets}, updated_at = NOW() WHERE id = $${params.length} RETURNING *`,
          params,
        );
        if (!result.rowCount) return next(new HttpError(404, `${table} not found`));
        const updated = result.rows[0];

        // Cache invalidation rules
        if (table === "companies") {
          invalidateCompany(updated.id).catch(() => {});
        }
        if (table === "applications") {
          invalidateApplication(updated.id, updated.user_id, updated.job_id).catch(() => {});
        }

        return res.json({
          status: "success",
          message: "Updated",
          data: serializeValue(updated),
        });
      } catch (error) {
        return next(error);
      }
    },
    remove: async (req, res, next) => {
      try {
        const id = parseId(req);
        if (id === null) return next(new HttpError(404, `${table} not found`));

        const returning = table === "applications" || table === "companies" ? "*" : "id";
        const result = await pool.query(
          `DELETE FROM ${table} WHERE id = $1 RETURNING ${returning}`,
          [id],
        );
        if (!result.rowCount) return next(new HttpError(404, `${table} not found`));

        const row = result.rows[0];

        if (table === "companies") {
          invalidateCompany(row.id).catch(() => {});
        }
        if (table === "applications") {
          invalidateApplication(row.id, row.user_id, row.job_id).catch(() => {});
        }

        return res.json({ status: "success", message: "Deleted" });
      } catch (error) {
        return next(error);
      }
    },
  };
}

async function listJobs(req, res, next) {
  try {
    const { title, "company-name": companyName } = req.query;
    const conditions = [];
    const values = [];
    if (title) {
      values.push(`%${title}%`);
      conditions.push(`j.title ILIKE $${values.length}`);
    }
    if (companyName) {
      values.push(`%${companyName}%`);
      conditions.push(`c.name ILIKE $${values.length}`);
    }
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const result = await pool.query(
      `SELECT j.*, c.name AS company_name, cat.name AS category_name FROM jobs j JOIN companies c ON c.id = j.company_id JOIN categories cat ON cat.id = j.category_id ${where} ORDER BY j.id DESC`,
      values,
    );
    return res.json({ status: "success", data: { jobs: serializeValue(result.rows) } });
  } catch (error) {
    return next(error);
  }
}

async function jobsByCompany(req, res, next) {
  try {
    const companyId = Number(req.params.companyId);
    if (Number.isNaN(companyId)) return res.json({ status: "success", data: { jobs: [] } });
    const result = await pool.query("SELECT * FROM jobs WHERE company_id = $1 ORDER BY id DESC", [
      companyId,
    ]);
    return res.json({ status: "success", data: { jobs: serializeValue(result.rows) } });
  } catch (error) {
    return next(error);
  }
}

async function jobsByCategory(req, res, next) {
  try {
    const categoryId = Number(req.params.categoryId);
    if (Number.isNaN(categoryId)) return res.json({ status: "success", data: { jobs: [] } });
    const result = await pool.query("SELECT * FROM jobs WHERE category_id = $1 ORDER BY id DESC", [
      categoryId,
    ]);
    return res.json({ status: "success", data: { jobs: serializeValue(result.rows) } });
  } catch (error) {
    return next(error);
  }
}

module.exports = { makeCrud, listJobs, jobsByCompany, jobsByCategory };
