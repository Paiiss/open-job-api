function errorHandler(err, req, res, next) {
  if (err.isJoi) {
    return res.status(400).json({
      status: "failed",
      message: err.details[0].message,
    });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    status: "failed",
    message: err.message || "Internal server error",
  });
}

module.exports = errorHandler;
