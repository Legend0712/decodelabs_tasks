const Doctor = require("../models/Doctor");
const { ApiError, sendSuccess } = require("../utils/helpers");

/**
 * Pillar 3 — The Action: CRUD & RESTful HTTP
 * READ = HTTP GET = MongoDB find()
 *
 * GET /api/doctors
 * Returns all active doctors. Supports ?specialization= filter.
 *
 * Mongoose query is PARAMETERIZED by default — user input is
 * never interpolated into a raw query string (Pillar 4: The Shield).
 */
async function getAllDoctors(req, res, next) {
  try {
    const filter = { isActive: true };

    // Optional specialization filter — mongoose handles it safely
    if (req.query.specialization) {
      filter.specialization = req.query.specialization;
    }

    const doctors = await Doctor.find(filter).sort({ name: 1 });

    sendSuccess(res, {
      statusCode: 200,
      message: "Doctors retrieved successfully.",
      data: doctors,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/doctors/:id
 * Returns a single doctor by MongoDB ObjectId.
 */
async function getDoctorById(req, res, next) {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor || !doctor.isActive) {
      throw new ApiError(404, `Doctor with ID ${req.params.id} was not found.`);
    }

    sendSuccess(res, {
      statusCode: 200,
      message: "Doctor retrieved successfully.",
      data: doctor,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllDoctors, getDoctorById };
