const express = require("express");
const { body, param } = require("express-validator");

const {
  getDoctors,
  createDoctor,
  updateDoctor,
  updateOwnAvailability
} = require("../controllers/doctorController");
const { protect, authorizeRoles } = require("../middleware/auth");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.get("/", protect, authorizeRoles("admin", "doctor", "patient", "nurse"), getDoctors);

router.put(
  "/me/availability",
  protect,
  authorizeRoles("doctor"),
  [
    body("availabilityStatus")
      .optional()
      .isIn(["Available", "Not Available"])
      .withMessage("Availability must be Available or Not Available."),
    body("availabilitySlots")
      .optional()
      .isArray()
      .withMessage("Availability slots must be an array.")
  ],
  validateRequest,
  updateOwnAvailability
);

router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  [
    body("doctorId").notEmpty().withMessage("Doctor ID is required."),
    body("name").notEmpty().withMessage("Doctor name is required."),
    body("domain").notEmpty().withMessage("Doctor domain is required."),
    body("userEmail").isEmail().withMessage("Doctor user email must be valid."),
    body("availabilityStatus")
      .optional()
      .isIn(["Available", "Not Available"])
      .withMessage("Availability must be Available or Not Available."),
    body("availabilitySlots")
      .optional()
      .isArray()
      .withMessage("Availability slots must be an array.")
  ],
  validateRequest,
  createDoctor
);

router.put(
  "/:id",
  protect,
  authorizeRoles("admin"),
  [
    param("id").isMongoId().withMessage("Invalid doctor ID."),
    body("availabilityStatus")
      .optional()
      .isIn(["Available", "Not Available"])
      .withMessage("Availability must be Available or Not Available."),
    body("availabilitySlots")
      .optional()
      .isArray()
      .withMessage("Availability slots must be an array.")
  ],
  validateRequest,
  updateDoctor
);

module.exports = router;
