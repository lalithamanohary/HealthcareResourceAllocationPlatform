const asyncHandler = require("../middleware/asyncHandler");
const MedicalRecord = require("../models/MedicalRecord");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");

const recordPopulate = [
  { path: "patient", select: "name disease roomNumber status linkedUser" },
  { path: "patientUser", select: "name email role" },
  { path: "doctor", populate: { path: "user", select: "name email role" } }
];

const findDoctorProfile = (userId) => Doctor.findOne({ user: userId }).select("_id");

const buildPatientReportSummary = (record) => {
  const fragments = [record.title, record.diagnosis, record.prescription].filter(Boolean);
  return fragments.join(". ");
};

const getMedicalRecords = asyncHandler(async (req, res) => {
  const query = {};

  if (req.user.role === "patient") {
    query.patientUser = req.user._id;
  } else if (req.user.role === "doctor") {
    const doctor = await findDoctorProfile(req.user._id);
    if (!doctor) {
      return res.status(200).json([]);
    }
    query.doctor = doctor._id;
  }

  const records = await MedicalRecord.find(query)
    .sort({ recordedAt: -1 })
    .populate(recordPopulate);

  res.status(200).json(records);
});

const createMedicalRecord = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.body.patientId).select("_id linkedUser");
  if (!patient) {
    res.status(400);
    throw new Error("Patient not found.");
  }

  let doctorId = req.body.doctorId;
  if (req.user.role === "doctor") {
    const doctor = await findDoctorProfile(req.user._id);
    if (!doctor) {
      res.status(404);
      throw new Error("Doctor profile not found.");
    }
    doctorId = doctor._id;
  }

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    res.status(400);
    throw new Error("Doctor not found.");
  }

  const record = await MedicalRecord.create({
    patient: patient._id,
    patientUser: patient.linkedUser || null,
    doctor: doctor._id,
    title: req.body.title,
    diagnosis: req.body.diagnosis,
    prescription: req.user.role === "doctor" ? req.body.prescription || "" : "",
    notes: req.body.notes || "",
    recordedAt: req.body.recordedAt || new Date()
  });

  await Patient.findByIdAndUpdate(patient._id, {
    $set: { reportSummary: buildPatientReportSummary(record) }
  });

  res.status(201).json(await record.populate(recordPopulate));
});

const updateMedicalRecord = asyncHandler(async (req, res) => {
  const record = await MedicalRecord.findById(req.params.id).populate({
    path: "doctor",
    select: "user"
  });

  if (!record) {
    res.status(404);
    throw new Error("Medical record not found.");
  }

  if (req.user.role === "doctor" && String(record.doctor.user) !== String(req.user._id)) {
    res.status(403);
    throw new Error("Doctors can update only records they created.");
  }

  if (req.body.title !== undefined) {
    record.title = req.body.title;
  }
  if (req.body.diagnosis !== undefined) {
    record.diagnosis = req.body.diagnosis;
  }
  if (req.body.prescription !== undefined) {
    if (req.user.role !== "doctor") {
      res.status(403);
      throw new Error("Only doctors can prescribe medication.");
    }
    record.prescription = req.body.prescription;
  }
  if (req.body.notes !== undefined) {
    record.notes = req.body.notes;
  }
  if (req.body.recordedAt !== undefined) {
    record.recordedAt = req.body.recordedAt;
  }

  await record.save();

  await Patient.findByIdAndUpdate(record.patient, {
    $set: { reportSummary: buildPatientReportSummary(record) }
  });

  res.status(200).json(await record.populate(recordPopulate));
});

module.exports = {
  getMedicalRecords,
  createMedicalRecord,
  updateMedicalRecord
};
