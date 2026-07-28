const express = require("express");
const { body, param } = require("express-validator");

const {
  getPatients,
  getMyPatientRecord,
  createPatient,
  updatePatient,
  deletePatient
} = require("../controllers/patientController");
const { protect, authorizeRoles } = require("../middleware/auth");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.get("/me", protect, authorizeRoles("patient"), getMyPatientRecord);

router.use(protect, authorizeRoles("admin", "doctor"));

router.get("/", getPatients);

router.post(
  "/",
  [
    body("name").notEmpty().withMessage("Patient name is required."),
    body("age").isInt({ min: 0 }).withMessage("Valid age is required."),
    body("gender")
      .isIn(["Male", "Female", "Other"])
      .withMessage("Gender must be Male, Female, or Other."),
    body("disease").notEmpty().withMessage("Disease is required."),
    body("roomNumber")
      .optional()
      .isString()
      .withMessage("Room number must be text."),
    body("reportSummary")
      .optional()
      .isString()
      .withMessage("Report summary must be text."),
    body("linkedUserEmail")
      .optional({ values: "falsy" })
      .isEmail()
      .withMessage("Linked patient email must be valid."),
    body("status")
      .optional()
      .isIn(["Admitted", "Critical", "Discharged"])
      .withMessage("Status must be Admitted, Critical, or Discharged.")
  ],
  validateRequest,
  createPatient
);

router.put(
  "/:id",
  [
    param("id").isMongoId().withMessage("Invalid patient ID."),
    body("name").optional().notEmpty().withMessage("Patient name cannot be empty."),
    body("age").optional().isInt({ min: 0 }).withMessage("Valid age is required."),
    body("gender")
      .optional()
      .isIn(["Male", "Female", "Other"])
      .withMessage("Gender must be Male, Female, or Other."),
    body("disease").optional().notEmpty().withMessage("Disease cannot be empty."),
    body("roomNumber")
      .optional()
      .isString()
      .withMessage("Room number must be text."),
    body("reportSummary")
      .optional()
      .isString()
      .withMessage("Report summary must be text."),
    body("linkedUserEmail")
      .optional({ values: "falsy" })
      .isEmail()
      .withMessage("Linked patient email must be valid."),
    body("status")
      .optional()
      .isIn(["Admitted", "Critical", "Discharged"])
      .withMessage("Status must be Admitted, Critical, or Discharged.")
  ],
  validateRequest,
  updatePatient
);

router.delete(
  "/:id",
  [param("id").isMongoId().withMessage("Invalid patient ID.")],
  validateRequest,
  deletePatient
);

module.exports = router;
