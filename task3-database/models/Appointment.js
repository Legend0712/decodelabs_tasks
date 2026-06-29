const mongoose = require("mongoose");

/**
 * Pillar 1 — The Blueprint: Schema & Design
 *
 * The Appointment schema demonstrates a One-to-Many relationship:
 *   One Doctor → Many Appointments
 *
 * The `doctorId` field is a Foreign Key (ref: "Doctor") that creates
 * a referential link to the Doctor collection, just like a SQL foreign key.
 *
 * Mongoose's `populate()` method can follow this reference to embed
 * the full doctor document in query results.
 *
 * Pillar 4 — The Shield: Integrity & Security
 * Mongoose uses parameterized queries internally — all user input is
 * treated as data, never as executable query logic, preventing NoSQL injection.
 */
const appointmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Patient name is required."],
      trim: true,
      minlength: [3, "Patient name must be at least 3 characters."],
    },

    email: {
      type: String,
      required: [true, "Email address is required."],
      trim: true,
      lowercase: true, // Always stored in lowercase — no case-sensitivity issues
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address.",
      ],
    },

    // Foreign Key → links to the Doctor collection (1:Many relationship)
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",                            // Tells Mongoose which model to populate
      required: [true, "Doctor selection is required."],
    },

    appointmentDate: {
      type: Date,
      required: [true, "Appointment date is required."],
    },

    reason: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      // CHECK constraint: only these values are valid
      enum: {
        values: ["confirmed", "cancelled", "completed"],
        message: "Status must be one of: confirmed, cancelled, completed.",
      },
      default: "confirmed",
    },
  },
  {
    timestamps: true, // Adds createdAt + updatedAt automatically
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

// Compound index: quickly find all appointments for a specific doctor
appointmentSchema.index({ doctorId: 1, appointmentDate: 1 });

// Index on email: quickly look up appointments by patient email
appointmentSchema.index({ email: 1 });

const Appointment = mongoose.model("Appointment", appointmentSchema);
module.exports = Appointment;
