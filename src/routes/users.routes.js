const express = require("express");

const validate = require("../middlewares/validate");
const usersController = require("../controllers/usersController");
const { registerSchema, userUpdateSchema } = require("../validations");
const auth = require("../middlewares/auth");

const router = express.Router();

router.post("/users", validate(registerSchema), usersController.register);
router.get("/users/:id", usersController.getUserById);
router.put("/users/:id", auth, validate(userUpdateSchema), usersController.updateUser);

module.exports = router;
