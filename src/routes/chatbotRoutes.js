const express = require("express");
const { body } = require("express-validator");

const { askAssistant } = require("../controllers/chatbotController");
const { protect, authorizeRoles } = require("../middleware/auth");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.post(
  "/ask",
  protect,
  authorizeRoles("admin", "doctor", "patient"),
  [body("question").optional().isString().withMessage("Question must be text.")],
  validateRequest,
  askAssistant
);

module.exports = router;
