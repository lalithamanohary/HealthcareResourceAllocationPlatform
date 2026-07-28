const asyncHandler = require("../middleware/asyncHandler");
const Patient = require("../models/Patient");
const User = require("../models/User");

const patientPopulate = [
  { path: "doctorAssigned", select: "name email role" },
  { path: "linkedUser", select: "name email role" }
];

const applyPatientPopulate = (query) => {
  patientPopulate.forEach((config) => query.populate(config));
  return query;
};

const resolveLinkedUserId = async (linkedUserEmail, res, patientId = null) => {
  if (linkedUserEmail === undefined) {
    return undefined;
  }

  const normalizedEmail = String(linkedUserEmail || "").trim().toLowerCase();
  if (!normalizedEmail) {
    return undefined;
  }

  const linkedUser = await User.findOne({
    email: normalizedEmail,
    role: "patient"
  }).select("_id");

  if (!linkedUser) {
    res.status(400);
    throw new Error("Linked patient account not found.");
  }

  const existingLink = await Patient.findOne({
    linkedUser: linkedUser._id,
    ...(patientId ? { _id: { $ne: patientId } } : {})
  }).select("_id");

  if (existingLink) {
    res.status(400);
    throw new Error("That patient account is already linked to another record.");
  }

  return linkedUser._id;
};

const normalizePatientPayload = async (req, res, patientId = null) => {
  const payload = { ...req.body };
  const linkedUserId = await resolveLinkedUserId(req.body.linkedUserEmail, res, patientId);

  delete payload.linkedUserEmail;

  if (linkedUserId !== undefined) {
    payload.linkedUser = linkedUserId;
  }

  if (payload.roomNumber !== undefined) {
    payload.roomNumber = String(payload.roomNumber || "").trim();
  }

  if (payload.reportSummary !== undefined) {
    payload.reportSummary = String(payload.reportSummary || "").trim();
  }

  return payload;
};

const getPatients = asyncHandler(async (req, res) => {
  const query = {};

  if (req.user.role === "doctor") {
    query.doctorAssigned = req.user._id;
  }

  if (req.query.status) {
    query.status = req.query.status;
  }

  const patients = await applyPatientPopulate(
    Patient.find(query).sort({ admissionDate: -1 })
  );

  res.status(200).json(patients);
});

const getMyPatientRecord = asyncHandler(async (req, res) => {
  const patient = await applyPatientPopulate(
    Patient.findOne({ linkedUser: req.user._id })
  );

  if (!patient) {
    res.status(404);
    throw new Error("No patient record is linked to this account yet.");
  }

  res.status(200).json(patient);
});

const createPatient = asyncHandler(async (req, res) => {
  const payload = await normalizePatientPayload(req, res);

  // Doctors can only assign patients to themselves.
  if (req.user.role === "doctor") {
    payload.doctorAssigned = req.user._id;
  }

  const patient = await Patient.create(payload);
  const populated = await patient.populate(patientPopulate);
  res.status(201).json(populated);
});

const updatePatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);

  if (!patient) {
    res.status(404);
    throw new Error("Patient not found.");
  }

  if (
    req.user.role === "doctor" &&
    String(patient.doctorAssigned) !== String(req.user._id)
  ) {
    res.status(403);
    throw new Error("Doctors can update only their assigned patients.");
  }

  const updates = await normalizePatientPayload(req, res, req.params.id);
  if (req.user.role === "doctor") {
    updates.doctorAssigned = req.user._id;
  }

  const updated = await Patient.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true
  }).populate(patientPopulate);

  res.status(200).json(updated);
});

const deletePatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);

  if (!patient) {
    res.status(404);
    throw new Error("Patient not found.");
  }

  if (
    req.user.role === "doctor" &&
    String(patient.doctorAssigned) !== String(req.user._id)
  ) {
    res.status(403);
    throw new Error("Doctors can delete only their assigned patients.");
  }

  await patient.deleteOne();
  res.status(200).json({ message: "Patient deleted successfully." });
});

module.exports = {
  getPatients,
  getMyPatientRecord,
  createPatient,
  updatePatient,
  deletePatient
};
