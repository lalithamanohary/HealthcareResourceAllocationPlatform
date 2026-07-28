const express = require("express");
const { body, param } = require("express-validator");

const { getBeds, createBed, updateBed } = require("../controllers/bedController");
const { protect, authorizeRoles } = require("../middleware/auth");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.get("/", protect, authorizeRoles("admin", "doctor", "patient", "nurse"), getBeds);

router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  [
    body("bedId").notEmpty().withMessage("Bed ID is required."),
    body("bedType")
      .isIn(["ICU", "General", "Recovery", "Emergency"])
      .withMessage("Bed type is invalid."),
    body("status")
      .optional()
      .isIn(["Available", "Occupied"])
      .withMessage("Bed status is invalid.")
  ],
  validateRequest,
  createBed
);

router.put(
  "/:id",
  protect,
  authorizeRoles("admin", "doctor"),
  [
    param("id").isMongoId().withMessage("Invalid bed ID."),
    body("bedType")
      .optional()
      .isIn(["ICU", "General", "Recovery", "Emergency"])
      .withMessage("Bed type is invalid."),
    body("status")
      .optional()
      .isIn(["Available", "Occupied"])
      .withMessage("Bed status is invalid."),
    body("assignedPatientId")
      .optional({ nullable: true, checkFalsy: true })
      .isMongoId()
      .withMessage("Assigned patient ID must be valid.")
  ],
  validateRequest,
  updateBed
);

module.exports = router;
