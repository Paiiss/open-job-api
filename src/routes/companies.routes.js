const express = require("express");

const auth = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const { makeCrud } = require("../controllers/genericController");
const { companySchema } = require("../validations");

const router = express.Router();

const companies = makeCrud({
  table: "companies",
  createFields: ["name", "location", "description"],
  updateFields: ["name", "location", "description"],
  listKey: "companies",
});

router.get("/companies", companies.list);
router.get("/companies/:id", companies.detail);

router.post("/companies", auth, validate(companySchema), companies.create);
router.put("/companies/:id", auth, validate(companySchema), companies.update);
router.delete("/companies/:id", auth, companies.remove);

module.exports = router;
