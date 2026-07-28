const express = require("express");
const { body } = require("express-validator");

const { getResources, updateResources } = require("../controllers/resourceController");
const { protect, authorizeRoles } = require("../middleware/auth");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.get("/", protect, authorizeRoles("admin", "doctor", "nurse"), getResources);

router.put(
  "/",
  protect,
  authorizeRoles("admin", "doctor"),
  [
    body("totalBeds").optional().isInt({ min: 0 }),
    body("availableBeds").optional().isInt({ min: 0 }),
    body("icuBeds").optional().isInt({ min: 0 }),
    body("availableICU").optional().isInt({ min: 0 }),
    body("staffCount").optional().isInt({ min: 0 })
  ],
  validateRequest,
  updateResources
);

module.exports = router;
