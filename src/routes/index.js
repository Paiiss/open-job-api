const express = require("express");

const usersRoutes = require("./users.routes");
const authenticationsRoutes = require("./authentications.routes");
const companiesRoutes = require("./companies.routes");
const categoriesRoutes = require("./categories.routes");
const jobsRoutes = require("./jobs.routes");
const documentsRoutes = require("./documents.routes");
const profileRoutes = require("./profile.routes");
const bookmarksRoutes = require("./bookmarks.routes");
const applicationsRoutes = require("./applications.routes");

const router = express.Router();

router.use(usersRoutes);
router.use(authenticationsRoutes);
router.use(companiesRoutes);
router.use(categoriesRoutes);
router.use(jobsRoutes);
router.use(documentsRoutes);
router.use(profileRoutes);
router.use(bookmarksRoutes);
router.use(applicationsRoutes);

module.exports = router;
