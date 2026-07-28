const express = require("express");
const { body } = require("express-validator");

const { getEmergency, createEmergency } = require("../controllers/emergencyController");
const { protect, authorizeRoles } = require("../middleware/auth");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.get("/", protect, authorizeRoles("admin", "doctor"), getEmergency);

router.post(
  "/",
  protect,
  authorizeRoles("admin", "doctor"),
  [
    body("message").notEmpty().withMessage("Emergency message is required."),
    body("level")
      .optional()
      .isIn(["Low", "Medium", "High"])
      .withMessage("Level must be Low, Medium, or High.")
  ],
  validateRequest,
  createEmergency
);

module.exports = router;

