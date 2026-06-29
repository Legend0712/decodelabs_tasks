require("dotenv").config();

const express = require("express");
const cors    = require("cors");

const connectDB     = require("./config/database");
const doctorsRouter = require("./routes/doctors");
const appointmentsRouter = require("./routes/appointments");
const { notFoundHandler, globalErrorHandler } = require("./middleware/errorHandler");
const { sendSuccess } = require("./utils/helpers");

const app  = express();
const PORT = process.env.PORT || 5000;

/* ──────────────────── Connect to MongoDB first ──────────────────────────── */
connectDB();

/* ──────────────────── Core middleware ───────────────────────────────────── */
app.use(cors({
  origin: process.env.CORS_ORIGIN === "*"
    ? "*"
    : (process.env.CORS_ORIGIN || "*").split(",").map((o) => o.trim()),
}));

app.use(express.json());

// Lightweight request logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () =>
    console.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${Date.now() - start}ms)`)
  );
  next();
});

/* ──────────────────── Routes ────────────────────────────────────────────── */
app.get("/", (req, res) => {
  sendSuccess(res, {
    message: "HealthSync API — Database Edition is running.",
    data: {
      service: "healthsync-db",
      version: require("./package.json").version,
      database: "MongoDB (Mongoose ORM)",
      endpoints: {
        doctors:      "/api/doctors",
        appointments: "/api/appointments",
      },
    },
  });
});

app.use("/api/doctors",      doctorsRouter);
app.use("/api/appointments", appointmentsRouter);

/* ──────────────────── Error handling ───────────────────────────────────── */
app.use(notFoundHandler);
app.use(globalErrorHandler);

/* ──────────────────── Start server ─────────────────────────────────────── */
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀  HealthSync API listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
