const express = require("express");

const validate = require("../middlewares/validate");
const usersController = require("../controllers/usersController");
const { registerSchema } = require("../validations");

const router = express.Router();

router.post("/users", validate(registerSchema), usersController.register);
router.get("/users/:id", usersController.getUserById);

module.exports = router;
