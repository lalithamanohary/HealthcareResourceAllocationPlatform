const express = require("express");

const { getPredictions, createPrediction } = require("../controllers/predictController");
const { protect, authorizeRoles } = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, authorizeRoles("admin", "doctor", "nurse"), getPredictions);
router.post("/", protect, authorizeRoles("admin", "doctor"), createPrediction);

module.exports = router;
