const fs = require("fs");
const pool = require("../config/db");
const HttpError = require("../utils/httpError");
const { serializeValue } = require("../utils/serializer");
const path = require("path");

async function listDocuments(req, res, next) {
  try {
    const result = await pool.query(
      "SELECT id, user_id, file_name, file_path, created_at FROM documents ORDER BY id DESC",
    );
    return res.json({
      status: "success",
      data: { documents: serializeValue(result.rows) },
    });
  } catch (error) {
    return next(error);
  }
}
async function getDocument(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return next(new HttpError(404, "Document not found"));

    const result = await pool.query(
      "SELECT id, user_id, file_name, file_path, created_at FROM documents WHERE id = $1",
      [id],
    );
    if (!result.rowCount) return next(new HttpError(404, "Document not found"));

    const doc = result.rows[0];
    const filePath = doc.file_path;
    const absolutePath = path.isAbsolute(filePath) ? filePath : path.join(process.cwd(), filePath);

    if (!fs.existsSync(absolutePath)) {
      return next(new HttpError(404, "Document not found"));
    }

    const safeName = (doc.file_name || "document.pdf").replace(/"/g, "");
    return res.sendFile(
      absolutePath,
      {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `inline; filename="${safeName}"`,
        },
      },
      (err) => {
        if (err) return next(err);
      },
    );
  } catch (error) {
    return next(error);
  }
}
async function uploadDocument(req, res, next) {
  try {
    if (!req.file) return next(new HttpError(400, "File is required (upload a PDF document)"));
    const result = await pool.query(
      "INSERT INTO documents (user_id, file_name, file_path) VALUES ($1, $2, $3) RETURNING id",
      [req.auth.id, req.file.originalname, req.file.path],
    );
    const row = result.rows[0];
    return res.status(201).json({
      status: "success",
      data: {
        documentId: String(row.id),
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
      },
    });
  } catch (error) {
    return next(error);
  }
}
async function deleteDocument(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return next(new HttpError(404, "Document not found"));

    const result = await pool.query("DELETE FROM documents WHERE id = $1 RETURNING id", [id]);
    if (!result.rowCount) return next(new HttpError(404, "Document not found"));
    return res.json({ status: "success", message: "Deleted" });
  } catch (error) {
    return next(error);
  }
}

module.exports = { listDocuments, getDocument, uploadDocument, deleteDocument };
