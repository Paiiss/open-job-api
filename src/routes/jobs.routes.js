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

router.post("/jobs", auth, validate(jobSchema), jobs.create);
router.put("/jobs/:id", auth, validate(jobUpdateSchema), jobs.update);
router.delete("/jobs/:id", auth, jobs.remove);

module.exports = router;
