const express = require("express");

const auth = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  makeCrud,
  listJobs,
  jobsByCompany,
  jobsByCategory,
} = require("../controllers/genericController");
const { jobSchema, jobUpdateSchema } = require("../validations");

const router = express.Router();

const jobs = makeCrud({
  table: "jobs",
  createFields: [
    "title",
    "description",
    "company_id",
    "category_id",
    "location",
    "salary_min",
    "salary_max",
    "owner_id",
  ],
  updateFields: [
    "title",
    "description",
    "company_id",
    "category_id",
    "location",
    "salary_min",
    "salary_max",
  ],
  listKey: "jobs",
});

router.get("/jobs", listJobs);
router.get("/jobs/company/:companyId", jobsByCompany);
router.get("/jobs/category/:categoryId", jobsByCategory);
router.get("/jobs/:id", jobs.detail);

router.post("/jobs", auth, validate(jobSchema), async (req, res, next) => {
  // owner_id diisi dari user yang sedang login (tidak dikirim dari client)
  req.body.owner_id = req.auth.id;
  return jobs.create(req, res, next);
});
router.put("/jobs/:id", auth, validate(jobUpdateSchema), jobs.update);
router.delete("/jobs/:id", auth, jobs.remove);

module.exports = router;
