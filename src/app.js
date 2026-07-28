const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const authRoutes = require("./routes/authRoutes");
const patientRoutes = require("./routes/patientRoutes");
const resourceRoutes = require("./routes/resourceRoutes");
const emergencyRoutes = require("./routes/emergencyRoutes");
const predictRoutes = require("./routes/predictRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const bedRoutes = require("./routes/bedRoutes");
const nurseRoutes = require("./routes/nurseRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const medicalRecordRoutes = require("./routes/medicalRecordRoutes");
const chatbotRoutes = require("./routes/chatbotRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*"
  })
);
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "backend-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/emergency", emergencyRoutes);
app.use("/api/predict", predictRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/beds", bedRoutes);
app.use("/api/nurses", nurseRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/records", medicalRecordRoutes);
app.use("/api/chatbot", chatbotRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
