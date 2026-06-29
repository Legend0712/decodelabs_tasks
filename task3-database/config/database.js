const mongoose = require("mongoose");

/**
 * Establishes a connection to MongoDB via Mongoose.
 *
 * Pillar 2 — The Bridge: Integration & Connection
 * Mongoose acts as the ORM bridge between application code and MongoDB,
 * translating JavaScript objects into database documents automatically.
 *
 * Connection events are logged so you can see the DB status at startup.
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error("❌  MONGODB_URI is not defined in your .env file.");
    console.error("    Copy .env.example to .env and add your MongoDB Atlas connection string.");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, {
      // These options silence deprecation warnings in Mongoose 7+
      serverSelectionTimeoutMS: 10000, // Fail fast if Atlas is unreachable (10s)
    });

    console.log(`✅  MongoDB connected: ${mongoose.connection.host}`);
  } catch (err) {
    console.error("❌  MongoDB connection failed:", err.message);
    process.exit(1); // Exit — the app is unusable without a database
  }

  // Log subsequent connection lifecycle events
  mongoose.connection.on("disconnected", () => {
    console.warn("⚠️   MongoDB disconnected.");
  });

  mongoose.connection.on("reconnected", () => {
    console.log("🔄  MongoDB reconnected.");
  });
}

module.exports = connectDB;
