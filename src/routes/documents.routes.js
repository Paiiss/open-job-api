const express = require("express");
const multer = require("multer");

const auth = require("../middlewares/auth");
const documentsController = require("../controllers/documentsController");

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.get("/documents", documentsController.listDocuments);
router.get("/documents/:id", documentsController.getDocument);

router.post("/documents", auth, upload.single("document"), documentsController.uploadDocument);
router.delete("/documents/:id", auth, documentsController.deleteDocument);

module.exports = router;
