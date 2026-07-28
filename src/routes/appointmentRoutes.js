const express = require("express");
const { body, param } = require("express-validator");

const {
  getAppointments,
  createAppointment,
  updateAppointment
} = require("../controllers/appointmentController");
const { protect, authorizeRoles } = require("../middleware/auth");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.get("/", protect, authorizeRoles("admin", "doctor", "patient", "nurse"), getAppointments);

router.post(
  "/",
  protect,
  authorizeRoles("patient"),
  [
    body("doctorId").isMongoId().withMessage("Doctor ID is required."),
    body("appointmentAt").isISO8601().withMessage("Appointment time must be valid."),
    body("reason").notEmpty().withMessage("Reason is required.")
  ],
  validateRequest,
  createAppointment
);

router.put(
  "/:id",
  protect,
  authorizeRoles("admin", "doctor"),
  [
    param("id").isMongoId().withMessage("Invalid appointment ID."),
    body("appointmentAt")
      .optional()
      .isISO8601()
      .withMessage("Appointment time must be valid."),
    body("status")
      .optional()
      .isIn(["Scheduled", "Completed", "Cancelled"])
      .withMessage("Appointment status is invalid.")
  ],
  validateRequest,
  updateAppointment
);

module.exports = router;
