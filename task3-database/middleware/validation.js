const mongoose = require("mongoose");
const { ApiError } = require("../utils/helpers");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_STATUSES = ["confirmed", "cancelled", "completed"];

/**
 * Pillar 3 — The Action: CRUD & RESTful HTTP
 * Pillar 4 — The Shield: Integrity & Security
 *
 * Validates appointment request bodies BEFORE they reach the controller.
 * Collects ALL errors in one pass so the client gets a full picture.
 *
 * partial = false → POST (all fields required)
 * partial = true  → PUT (at least one field required, each must be valid)
 */
function validateAppointment({ partial = false } = {}) {
  return (req, res, next) => {
    try {
      const { name, email, doctorId, appointmentDate, status, reason } = req.body || {};
      const errors = [];

      const has = (v) => v !== undefined && v !== null;

      // ── Name ──────────────────────────────────────────────────────────────
      if (!partial || has(name)) {
        if (typeof name !== "string" || name.trim().length < 3) {
          errors.push("Name is required and must be at least 3 characters.");
        }
      }

      // ── Email ─────────────────────────────────────────────────────────────
      if (!partial || has(email)) {
        if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
          errors.push("A valid email address is required.");
        }
      }

      // ── Doctor ID (must be a valid MongoDB ObjectId) ──────────────────────
      if (!partial || has(doctorId)) {
        if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
          errors.push("A valid Doctor ID (MongoDB ObjectId) is required.");
        }
      }

      // ── Appointment Date ───────────────────────────────────────────────────
      if (!partial || has(appointmentDate)) {
        if (!appointmentDate || Number.isNaN(Date.parse(appointmentDate))) {
          errors.push("A valid appointment date is required (e.g. 2026-07-01).");
        }
      }

      // ── Status (optional field on PUT) ─────────────────────────────────────
      if (has(status)) {
        if (!ALLOWED_STATUSES.includes(String(status).toLowerCase())) {
          errors.push(`Status must be one of: ${ALLOWED_STATUSES.join(", ")}.`);
        } else {
          req.body.status = String(status).toLowerCase();
        }
      }

      // ── At-least-one check for partial updates ─────────────────────────────
      if (partial && !has(name) && !has(email) && !has(doctorId) && !has(appointmentDate) && !has(status) && !has(reason)) {
        errors.push("At least one field must be provided for an update.");
      }

      if (errors.length > 0) {
        throw new ApiError(400, "Validation failed.", errors);
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}

/**
 * Validates that :id is a valid MongoDB ObjectId.
 * Rejects requests early before any DB query is made.
 */
function validateObjectId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(
      new ApiError(400, `"${req.params.id}" is not a valid ID format.`)
    );
  }
  next();
}

module.exports = { validateAppointment, validateObjectId };
