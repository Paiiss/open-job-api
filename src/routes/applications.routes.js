const express = require("express");

const auth = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const pool = require("../config/db");
const { serializeValue } = require("../utils/serializer");
const { makeCrud } = require("../controllers/genericController");
const { applicationSchema } = require("../validations");
const HttpError = require("../utils/httpError");
const { invalidateApplication } = require("../services/cache");
const { applicationsByUserKey, applicationsByJobKey } = require("../services/cacheKeys");
const { getJsonFromCache, setJsonToCache } = require("../services/cache");
const { publishApplicationCreated } = require("../services/rabbitmqClient");

const router = express.Router();

const applications = makeCrud({
  table: "applications",
  createFields: ["job_id", "status", "note", "user_id"],
  updateFields: ["status", "note"],
  listKey: "applications",
});

router.post("/applications", auth, validate(applicationSchema), async (req, res, next) => {
  try {
    const userId = req.auth.id;
    const { job_id, status, note } = req.body;

    const result = await pool.query(
      `INSERT INTO applications (user_id, job_id, status, note)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [userId, job_id, status, note],
    );

    const row = result.rows[0];

    // Cache invalidation rules for applications
    await invalidateApplication(row.id, row.user_id, row.job_id);

    // MQ publish: payload only application_id
    await publishApplicationCreated(row.id);

    return res.status(201).json({
      status: "success",
      data: serializeValue(row),
    });
  } catch (error) {
    if (error.code === "23505") {
      return next(new HttpError(400, "Application already exists"));
    }
    return next(error);
  }
});

router.get("/applications", auth, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT
         a.*,
         u.full_name AS applicant_name,
         u.email AS applicant_email,
         j.title AS job_title,
         c.name AS company_name,
         cat.name AS category_name,
         j.location AS job_location
       FROM applications a
       JOIN users u ON u.id = a.user_id
       JOIN jobs j ON j.id = a.job_id
       JOIN companies c ON c.id = j.company_id
       JOIN categories cat ON cat.id = j.category_id
       ORDER BY a.id DESC`,
    );
    return res.json({ status: "success", data: { applications: serializeValue(result.rows) } });
  } catch (error) {
    return next(error);
  }
});
router.get("/applications/:id", auth, applications.detail);
router.put("/applications/:id", auth, applications.update);
router.delete("/applications/:id", auth, applications.remove);

router.get("/applications/user/:userId", auth, async (req, res, next) => {
  try {
    const userId = Number(req.params.userId);
    if (Number.isNaN(userId)) {
      return res.json({ status: "success", data: { applications: [] } });
    }

    const cacheKey = applicationsByUserKey(userId);
    const cached = await getJsonFromCache(cacheKey);
    if (cached) {
      res.set("X-Data-Source", "cache");
      return res.json(cached);
    }

    const result = await pool.query(
      "SELECT * FROM applications WHERE user_id = $1 ORDER BY id DESC",
      [userId],
    );

    const response = {
      status: "success",
      data: { applications: serializeValue(result.rows) },
    };

    res.set("X-Data-Source", "database");
    setJsonToCache(cacheKey, response).catch(() => {});
    return res.json(response);
  } catch (error) {
    return next(error);
  }
});

router.get("/applications/job/:jobId", auth, async (req, res, next) => {
  try {
    const jobId = Number(req.params.jobId);
    if (Number.isNaN(jobId)) {
      return res.json({ status: "success", data: { applications: [] } });
    }

    const cacheKey = applicationsByJobKey(jobId);
    const cached = await getJsonFromCache(cacheKey);
    if (cached) {
      res.set("X-Data-Source", "cache");
      return res.json(cached);
    }

    const result = await pool.query(
      "SELECT * FROM applications WHERE job_id = $1 ORDER BY id DESC",
      [jobId],
    );

    const response = {
      status: "success",
      data: { applications: serializeValue(result.rows) },
    };

    res.set("X-Data-Source", "database");
    setJsonToCache(cacheKey, response).catch(() => {});
    return res.json(response);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
