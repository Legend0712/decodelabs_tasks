/**
 * Database Seeder
 * Run with: npm run seed
 *
 * Clears existing doctor records and inserts 10 fresh seed doctors.
 * Safe to run multiple times — it always starts clean.
 */

require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/database");
const Doctor = require("../models/Doctor");

const seedDoctors = [
  { name: "Dr. Sarah Wilson",    specialization: "Cardiology",       experience: 12, availability: "Mon-Fri" },
  { name: "Dr. Marcus Olu",      specialization: "Cardiology",       experience: 18, availability: "Mon-Sat" },
  { name: "Dr. Helena Brandt",   specialization: "Neurology",        experience: 11, availability: "Tue-Sat" },
  { name: "Dr. Victor Hsu",      specialization: "Neurology",        experience: 14, availability: "Mon-Fri" },
  { name: "Dr. Daniel Kim",      specialization: "Orthopedics",      experience: 15, availability: "Mon-Fri" },
  { name: "Dr. Omar Farouk",     specialization: "Orthopedics",      experience: 8,  availability: "Wed-Sun" },
  { name: "Dr. Sofia Reyes",     specialization: "Dermatology",      experience: 7,  availability: "Mon-Fri" },
  { name: "Dr. Greta Lindholm",  specialization: "Dermatology",      experience: 6,  availability: "Tue-Sat" },
  { name: "Dr. Priya Nadarajah", specialization: "Pediatrics",       experience: 9,  availability: "Mon-Sat" },
  { name: "Dr. Amara Whitfield", specialization: "General Medicine", experience: 12, availability: "Mon-Fri" },
];

async function seed() {
  try {
    await connectDB();

    // Clear existing doctors so we don't get duplicates on re-runs
    await Doctor.deleteMany({});
    console.log("🗑️   Cleared existing doctor records.");

    const inserted = await Doctor.insertMany(seedDoctors);
    console.log(`🌱  Seeded ${inserted.length} doctors successfully.`);

    inserted.forEach((doc) => {
      console.log(`     ✓ ${doc.name} — ${doc.specialization}`);
    });
  } catch (err) {
    console.error("❌  Seed failed:", err.message);
  } finally {
    await mongoose.disconnect();
    console.log("🔌  Disconnected from MongoDB.");
    process.exit(0);
  }
}

seed();
