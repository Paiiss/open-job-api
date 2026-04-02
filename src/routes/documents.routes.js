const express = require("express");
const multer = require("multer");

const auth = require("../middlewares/auth");
const documentsController = require("../controllers/documentsController");
const HttpError = require("../utils/httpError");

const router = express.Router();

const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (req, file, cb) => {
    // Multer provides mimetype from the multipart stream.
    const mimetype = (file.mimetype || "").toLowerCase();
    if (!mimetype.includes("pdf")) {
      return cb(new HttpError(400, "Only PDF files are allowed"));
    }
    return cb(null, true);
  },
});

router.get("/documents", documentsController.listDocuments);
router.get("/documents/:id", documentsController.getDocument);

router.post("/documents", auth, upload.single("document"), documentsController.uploadDocument);
router.delete("/documents/:id", auth, documentsController.deleteDocument);

module.exports = router;
