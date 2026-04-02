const pool = require("../config/db");
const HttpError = require("../utils/httpError");

async function listDocuments(req, res, next) {
  try {
    const result = await pool.query(
      "SELECT id, user_id, file_name, file_path, created_at FROM documents ORDER BY id DESC",
    );
    return res.json({ status: "success", data: result.rows });
  } catch (error) {
    return next(error);
  }
}
async function getDocument(req, res, next) {
  try {
    const result = await pool.query(
      "SELECT id, user_id, file_name, file_path, created_at FROM documents WHERE id = $1",
      [req.params.id],
    );
    if (!result.rowCount) return next(new HttpError(404, "Document not found"));
    return res.json({ status: "success", data: result.rows[0] });
  } catch (error) {
    return next(error);
  }
}
async function uploadDocument(req, res, next) {
  try {
    if (!req.file) return next(new HttpError(400, "Document file is required"));
    const result = await pool.query(
      "INSERT INTO documents (user_id, file_name, file_path) VALUES ($1, $2, $3) RETURNING *",
      [req.auth.id, req.file.originalname, req.file.path],
    );
    return res.status(201).json({ status: "success", data: result.rows[0] });
  } catch (error) {
    return next(error);
  }
}
async function deleteDocument(req, res, next) {
  try {
    const result = await pool.query("DELETE FROM documents WHERE id = $1 RETURNING id", [
      req.params.id,
    ]);
    if (!result.rowCount) return next(new HttpError(404, "Document not found"));
    return res.json({ status: "success", message: "Deleted" });
  } catch (error) {
    return next(error);
  }
}

module.exports = { listDocuments, getDocument, uploadDocument, deleteDocument };
