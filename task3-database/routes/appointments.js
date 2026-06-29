const express = require("express");
const router = express.Router();

const {
  getAllAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} = require("../controllers/appointmentsController");

const { validateAppointment, validateObjectId } = require("../middleware/validation");

// GET    /api/appointments           — all appointments (supports ?doctorId= ?status=)
router.get("/",    getAllAppointments);

// GET    /api/appointments/:id       — single appointment
router.get("/:id", validateObjectId, getAppointmentById);

// POST   /api/appointments           — create new appointment
router.post("/",   validateAppointment({ partial: false }), createAppointment);

// PUT    /api/appointments/:id       — update appointment (partial supported)
router.put("/:id", validateObjectId, validateAppointment({ partial: true }), updateAppointment);

// DELETE /api/appointments/:id       — delete appointment
router.delete("/:id", validateObjectId, deleteAppointment);

module.exports = router;
