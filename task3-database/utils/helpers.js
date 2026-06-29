// ─── ApiError ────────────────────────────────────────────────────────────────

/**
 * Custom error class carrying an HTTP status code.
 * Thrown by controllers/middleware and caught by globalErrorHandler.
 */
class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.details = details; // optional: array of field-level validation messages
  }
}

// ─── Success response helper ──────────────────────────────────────────────────

/**
 * Sends a consistent success-response envelope:
 * { success: true, message, data }
 */
function sendSuccess(res, { statusCode = 200, message = "Success", data = null } = {}) {
  const body = { success: true, message };
  if (data !== null) body.data = data;
  return res.status(statusCode).json(body);
}

module.exports = { ApiError, sendSuccess };
