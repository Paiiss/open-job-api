const express = require("express");

const auth = require("../middlewares/auth");
const profileController = require("../controllers/profileController");

const router = express.Router();

router.get("/profile", auth, profileController.profile);
router.get("/profile/applications", auth, profileController.myApplications);
router.get("/profile/bookmarks", auth, profileController.myBookmarks);

module.exports = router;
