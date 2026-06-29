const mongoose = require("mongoose");

/**
 * Pillar 1 — The Blueprint: Schema & Design
 *
 * The Doctor schema enforces data integrity at the DATABASE level,
 * not just in application code. This means even a direct database
 * insert would be rejected if it violated these rules.
 *
 * Constraints used:
 *   required   → NOT NULL equivalent: field cannot be empty
 *   trim       → strips whitespace automatically
 *   minlength  → minimum character count enforced by the DB
 *   enum       → restricts to a predefined set of valid values (CHECK equivalent)
 *   min        → numeric range validation
 */
const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Doctor name is required."],
      trim: true,
      minlength: [3, "Doctor name must be at least 3 characters."],
    },

    specialization: {
      type: String,
      required: [true, "Specialization is required."],
      trim: true,
      // Pillar 4 — CHECK constraint: only these specializations are valid
      enum: {
        values: [
          "Cardiology",
          "Neurology",
          "Orthopedics",
          "Dermatology",
          "Pediatrics",
          "General Medicine",
          "Psychiatry",
        ],
        message: "{VALUE} is not a recognized medical specialization.",
      },
    },

    experience: {
      type: Number,
      required: [true, "Years of experience is required."],
      min: [0, "Experience cannot be negative."],
    },

    availability: {
      type: String,
      required: [true, "Availability schedule is required."],
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true, // Soft-delete support: set false instead of removing records
    },
  },
  {
    // Mongoose automatically adds createdAt and updatedAt fields
    timestamps: true,
    // Clean up the JSON output: remove __v (internal version key)
    toJSON: {
      transform(doc, ret) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Index for faster specialization-based filtering queries
doctorSchema.index({ specialization: 1 });

const Doctor = mongoose.model("Doctor", doctorSchema);
module.exports = Doctor;
