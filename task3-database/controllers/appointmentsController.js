const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const { ApiError, sendSuccess } = require("../utils/helpers");

/**
 * Pillar 3 — The Action: CRUD & RESTful HTTP
 *
 * Every operation maps to:
 *   CREATE → HTTP POST  → MongoDB insertOne  (via Mongoose .save())
 *   READ   → HTTP GET   → MongoDB find()
 *   UPDATE → HTTP PUT   → MongoDB updateOne  (via Mongoose .findByIdAndUpdate())
 *   DELETE → HTTP DELETE→ MongoDB deleteOne  (via Mongoose .findByIdAndDelete())
 *
 * Pillar 4 — The Shield:
 *   - Mongoose uses parameterized queries internally — no raw string injection possible
 *   - doctorId is validated as an ObjectId at the middleware level
 *   - Doctor existence is verified before creating any appointment (referential integrity)
 */

// ─── READ ALL ─────────────────────────────────────────────────────────────────

/**
 * GET /api/appointments
 * Returns all appointments, newest first.
 * Populates the doctor field with name and specialization.
 * Supports optional ?doctorId= and ?status= filters.
 */
async function getAllAppointments(req, res, next) {
  try {
    const filter = {};
    if (req.query.doctorId) filter.doctorId = req.query.doctorId;
    if (req.query.status)   filter.status   = req.query.status;

    const appointments = await Appointment.find(filter)
      .populate("doctorId", "name specialization availability") // JOIN-like: embed doctor info
      .sort({ createdAt: -1 });

    sendSuccess(res, {
      statusCode: 200,
      message: "Appointments retrieved successfully.",
      data: appointments,
    });
  } catch (err) {
    next(err);
  }
}

// ─── READ ONE ─────────────────────────────────────────────────────────────────

/**
 * GET /api/appointments/:id
 * Returns a single appointment with full doctor details populated.
 */
async function getAppointmentById(req, res, next) {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("doctorId", "name specialization availability");

    if (!appointment) {
      throw new ApiError(404, `Appointment with ID ${req.params.id} was not found.`);
    }

    sendSuccess(res, {
      statusCode: 200,
      message: "Appointment retrieved successfully.",
      data: appointment,
    });
  } catch (err) {
    next(err);
  }
}

// ─── CREATE ───────────────────────────────────────────────────────────────────

/**
 * POST /api/appointments
 * Creates a new appointment.
 * Verifies the referenced doctor exists before inserting (referential integrity).
 */
async function createAppointment(req, res, next) {
  try {
    const { name, email, doctorId, appointmentDate, reason } = req.body;

    // Enforce referential integrity: doctor must exist in the DB
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isActive) {
      throw new ApiError(404, `Doctor with ID ${doctorId} was not found.`);
    }

    // Mongoose .save() triggers schema-level validation (Pillar 4)
    const appointment = new Appointment({
      name:            name.trim(),
      email:           email.trim().toLowerCase(),
      doctorId,
      appointmentDate: new Date(appointmentDate),
      reason:          reason ? reason.trim() : "",
      status:          "confirmed",
    });

    await appointment.save();

    // Populate doctor details in the response for immediate usability
    await appointment.populate("doctorId", "name specialization availability");

    sendSuccess(res, {
      statusCode: 201,
      message: "Appointment created successfully.",
      data: appointment,
    });
  } catch (err) {
    next(err);
  }
}

// ─── UPDATE ───────────────────────────────────────────────────────────────────

/**
 * PUT /api/appointments/:id
 * Partially or fully updates an appointment.
 * If doctorId is being changed, verifies the new doctor exists first.
 */
async function updateAppointment(req, res, next) {
  try {
    const { name, email, doctorId, appointmentDate, status, reason } = req.body;

    // If changing doctor, verify the new doctor exists
    if (doctorId) {
      const doctor = await Doctor.findById(doctorId);
      if (!doctor || !doctor.isActive) {
        throw new ApiError(404, `Doctor with ID ${doctorId} was not found.`);
      }
    }

    // Build update object from only the provided fields
    const updates = {};
    if (name            !== undefined) updates.name            = name.trim();
    if (email           !== undefined) updates.email           = email.trim().toLowerCase();
    if (doctorId        !== undefined) updates.doctorId        = doctorId;
    if (appointmentDate !== undefined) updates.appointmentDate = new Date(appointmentDate);
    if (status          !== undefined) updates.status          = status;
    if (reason          !== undefined) updates.reason          = reason.trim();

    // { new: true } returns the updated document, not the original
    // { runValidators: true } runs schema validation on the updated fields
    const updated = await Appointment.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate("doctorId", "name specialization availability");

    if (!updated) {
      throw new ApiError(404, `Appointment with ID ${req.params.id} was not found.`);
    }

    sendSuccess(res, {
      statusCode: 200,
      message: "Appointment updated successfully.",
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

// ─── DELETE ───────────────────────────────────────────────────────────────────

/**
 * DELETE /api/appointments/:id
 * Permanently deletes an appointment. Returns 204 No Content.
 */
async function deleteAppointment(req, res, next) {
  try {
    const deleted = await Appointment.findByIdAndDelete(req.params.id);

    if (!deleted) {
      throw new ApiError(404, `Appointment with ID ${req.params.id} was not found.`);
    }

    // 204 No Content — success with no response body (HTTP standard)
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
};
