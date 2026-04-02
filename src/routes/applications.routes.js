const express = require("express");

const auth = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const pool = require("../config/db");
const { serializeValue } = require("../utils/serializer");
const { makeCrud } = require("../controllers/genericController");
const { applicationSchema } = require("../validations");

const router = express.Router();

const applications = makeCrud({
  table: "applications",
  createFields: ["job_id", "status", "note", "user_id"],
  updateFields: ["status", "note"],
  listKey: "applications",
});

router.post("/applications", auth, validate(applicationSchema), async (req, res, next) => {
  req.body.user_id = req.auth.id;
  return applications.create(req, res, next);
});

router.get("/applications", auth, applications.list);
router.get("/applications/:id", auth, applications.detail);
router.put("/applications/:id", auth, applications.update);
router.delete("/applications/:id", auth, applications.remove);

router.get("/applications/user/:userId", auth, async (req, res, next) => {
  try {
    const userId = Number(req.params.userId);
    if (Number.isNaN(userId)) {
      return res.json({ status: "success", data: { applications: [] } });
    }

    const result = await pool.query(
      "SELECT * FROM applications WHERE user_id = $1 ORDER BY id DESC",
      [userId],
    );

    return res.json({
      status: "success",
      data: { applications: serializeValue(result.rows) },
    });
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

    const result = await pool.query(
      "SELECT * FROM applications WHERE job_id = $1 ORDER BY id DESC",
      [jobId],
    );

    return res.json({
      status: "success",
      data: { applications: serializeValue(result.rows) },
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
