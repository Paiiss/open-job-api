const express = require("express");

const auth = require("../middlewares/auth");
const bookmarksController = require("../controllers/bookmarksController");

const router = express.Router();

router.post("/jobs/:jobId/bookmark", auth, bookmarksController.createBookmark);
router.get("/jobs/:jobId/bookmark/:id", auth, bookmarksController.getBookmarkDetail);
router.delete("/jobs/:jobId/bookmark", auth, bookmarksController.deleteBookmark);
router.get("/bookmarks", auth, bookmarksController.listMyBookmarks);

module.exports = router;
