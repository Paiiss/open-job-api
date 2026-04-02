const express = require("express");

const auth = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const { makeCrud } = require("../controllers/genericController");
const { categorySchema } = require("../validations");

const router = express.Router();

const categories = makeCrud({
  table: "categories",
  createFields: ["name"],
  updateFields: ["name"],
  listKey: "categories",
});

router.get("/categories", categories.list);
router.get("/categories/:id", categories.detail);

router.post("/categories", auth, validate(categorySchema), categories.create);
router.put("/categories/:id", auth, validate(categorySchema), categories.update);
router.delete("/categories/:id", auth, categories.remove);

module.exports = router;
