const express = require("express");
const router = express.Router();
const { getAllDoctors, getDoctorById } = require("../controllers/doctorsController");
const { validateObjectId } = require("../middleware/validation");

// GET /api/doctors          — list all (supports ?specialization= filter)
router.get("/", getAllDoctors);

// GET /api/doctors/:id      — single doctor by MongoDB ObjectId
router.get("/:id", validateObjectId, getDoctorById);

module.exports = router;
