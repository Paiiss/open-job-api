const express = require("express");

const auth = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const authController = require("../controllers/authController");
const { loginSchema, refreshSchema, logoutSchema } = require("../validations");

const router = express.Router();

router.post("/authentications", validate(loginSchema), authController.login);
router.put("/authentications", validate(refreshSchema), authController.refresh);
router.delete("/authentications", auth, validate(logoutSchema), authController.logout);

module.exports = router;
