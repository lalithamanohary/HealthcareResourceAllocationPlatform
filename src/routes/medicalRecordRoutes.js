const express = require("express");
const { body, param } = require("express-validator");

const {
  getMedicalRecords,
  createMedicalRecord,
  updateMedicalRecord
} = require("../controllers/medicalRecordController");
const { protect, authorizeRoles } = require("../middleware/auth");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.get("/", protect, authorizeRoles("admin", "doctor", "patient", "nurse"), getMedicalRecords);

router.post(
  "/",
  protect,
  authorizeRoles("admin", "doctor"),
  [
    body("patientId").isMongoId().withMessage("Patient ID is required."),
    body("doctorId").optional().isMongoId().withMessage("Doctor ID must be valid."),
    body("title").notEmpty().withMessage("Record title is required."),
    body("diagnosis").notEmpty().withMessage("Diagnosis is required."),
    body("recordedAt").optional().isISO8601().withMessage("Record date must be valid.")
  ],
  validateRequest,
  createMedicalRecord
);

router.put(
  "/:id",
  protect,
  authorizeRoles("admin", "doctor"),
  [
    param("id").isMongoId().withMessage("Invalid medical record ID."),
    body("recordedAt").optional().isISO8601().withMessage("Record date must be valid.")
  ],
  validateRequest,
  updateMedicalRecord
);

module.exports = router;
