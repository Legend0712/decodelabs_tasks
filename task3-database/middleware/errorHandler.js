const { ApiError } = require("../utils/helpers");

/**
 * 404 handler — catches any request that didn't match a route.
 */
function notFoundHandler(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Pillar 4 — The Shield: Integrity & Security
 *
 * Centralized error handler. Translates Mongoose-specific errors
 * (validation failures, duplicate keys, cast errors) into clean
 * API responses the client can act on.
 *
 * Must be the LAST middleware registered in server.js.
 */
// eslint-disable-next-line no-unused-vars
function globalErrorHandler(err, req, res, next) {
  // ── Mongoose Validation Error ──────────────────────────────────────────────
  // Triggered when a document fails schema-level constraints (required, enum, etc.)
  if (err.name === "ValidationError") {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: "Database validation failed.",
      errors: details,
    });
  }

  // ── Mongoose CastError ─────────────────────────────────────────────────────
  // Triggered when an invalid ObjectId is passed to a query
  if (err.name === "CastError" && err.kind === "ObjectId") {
    return res.status(400).json({
      success: false,
      message: `Invalid ID format: "${err.value}".`,
    });
  }

  // ── MongoDB Duplicate Key Error ────────────────────────────────────────────
  // Error code 11000 = unique index violation
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({
      success: false,
      message: `A record with this ${field} already exists.`,
    });
  }

  // ── Custom ApiError ────────────────────────────────────────────────────────
  if (err instanceof ApiError) {
    const body = { success: false, message: err.message };
    if (err.details) body.errors = err.details;
    return res.status(err.statusCode).json(body);
  }

  // ── Unexpected / Unknown Error ─────────────────────────────────────────────
  console.error("[Unhandled Error]", err);
  const body = { success: false, message: "Internal Server Error." };
  if (process.env.NODE_ENV === "development") body.stack = err.stack;
  return res.status(500).json(body);
}

module.exports = { notFoundHandler, globalErrorHandler };
