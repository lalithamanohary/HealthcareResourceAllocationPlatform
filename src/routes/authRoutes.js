const express = require("express");
const { body } = require("express-validator");

const { register, login, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.post(
  "/register",
  [
    body("name").notEmpty().withMessage("Name is required."),
    body("email")
      .trim()
      .normalizeEmail()
      .isEmail()
      .withMessage("Valid email is required."),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters."),
    body("role")
      .optional()
      .isIn(["admin", "doctor", "nurse", "patient"])
      .withMessage("Role must be one of admin, doctor, nurse, or patient.")
  ],
  validateRequest,
  register
);

router.post(
  "/login",
  [
    body("email")
      .trim()
      .normalizeEmail()
      .isEmail()
      .withMessage("Valid email is required."),
    body("password").notEmpty().withMessage("Password is required.")
  ],
  validateRequest,
  login
);

router.get("/me", protect, getMe);

module.exports = router;
