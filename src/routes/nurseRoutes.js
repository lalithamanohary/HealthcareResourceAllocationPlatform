const express = require("express");
const { body, param } = require("express-validator");

const {
  getNurses,
  createNurse,
  updateNurse,
  updateOwnAvailability,
  assignPatients
} = require("../controllers/nurseController");
const { protect, authorizeRoles } = require("../middleware/auth");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.get("/", protect, authorizeRoles("admin", "doctor", "patient", "nurse"), getNurses);

router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  [
    body("nurseId").notEmpty().withMessage("Nurse ID is required."),
    body("name").notEmpty().withMessage("Nurse name is required."),
    body("userEmail")
      .optional({ values: "falsy" })
      .isEmail()
      .withMessage("Nurse login email must be valid."),
    body("availabilityStatus")
      .optional()
      .isIn(["Available", "Not Available"])
      .withMessage("Availability must be Available or Not Available.")
  ],
  validateRequest,
  createNurse
);

router.put(
  "/:id",
  protect,
  authorizeRoles("admin"),
  [
    param("id").isMongoId().withMessage("Invalid nurse ID."),
    body("userEmail")
      .optional({ values: "falsy" })
      .isEmail()
      .withMessage("Nurse login email must be valid."),
    body("availabilityStatus")
      .optional()
      .isIn(["Available", "Not Available"])
      .withMessage("Availability must be Available or Not Available.")
  ],
  validateRequest,
  updateNurse
);

router.put(
  "/me/availability",
  protect,
  authorizeRoles("nurse"),
  [
    body("availabilityStatus")
      .optional()
      .isIn(["Available", "Not Available"])
      .withMessage("Availability must be Available or Not Available.")
  ],
  validateRequest,
  updateOwnAvailability
);

router.put(
  "/:id/assign",
  protect,
  authorizeRoles("admin", "doctor"),
  [
    param("id").isMongoId().withMessage("Invalid nurse ID."),
    body("patientIds").isArray().withMessage("Patient IDs must be an array.")
  ],
  validateRequest,
  assignPatients
);

module.exports = router;
