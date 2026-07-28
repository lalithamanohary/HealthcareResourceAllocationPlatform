const asyncHandler = require("../middleware/asyncHandler");
const Doctor = require("../models/Doctor");
const User = require("../models/User");

const doctorPopulate = [{ path: "user", select: "name email role" }];

const normalizeSlots = (slots) =>
  Array.isArray(slots)
    ? slots.map((slot) => String(slot || "").trim()).filter(Boolean)
    : [];

const getDoctors = asyncHandler(async (_req, res) => {
  const doctors = await Doctor.find().sort({ name: 1 }).populate(doctorPopulate);
  res.status(200).json(doctors);
});

const createDoctor = asyncHandler(async (req, res) => {
  const userEmail = String(req.body.userEmail || "").trim().toLowerCase();
  const user = await User.findOne({ email: userEmail, role: "doctor" }).select("_id");

  if (!user) {
    res.status(400);
    throw new Error("Doctor user account not found for the provided email.");
  }

  const existing = await Doctor.findOne({
    $or: [{ doctorId: req.body.doctorId }, { user: user._id }]
  });

  if (existing) {
    res.status(400);
    throw new Error("Doctor profile already exists for this ID or user.");
  }

  const doctor = await Doctor.create({
    user: user._id,
    doctorId: req.body.doctorId,
    name: req.body.name,
    domain: req.body.domain,
    availabilityStatus: req.body.availabilityStatus || "Available",
    availabilitySlots: normalizeSlots(req.body.availabilitySlots)
  });

  res.status(201).json(await doctor.populate(doctorPopulate));
});

const updateDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);

  if (!doctor) {
    res.status(404);
    throw new Error("Doctor not found.");
  }

  if (req.body.name !== undefined) {
    doctor.name = req.body.name;
  }
  if (req.body.domain !== undefined) {
    doctor.domain = req.body.domain;
  }
  if (req.body.availabilityStatus !== undefined) {
    doctor.availabilityStatus = req.body.availabilityStatus;
  }
  if (req.body.availabilitySlots !== undefined) {
    doctor.availabilitySlots = normalizeSlots(req.body.availabilitySlots);
  }

  await doctor.save();
  res.status(200).json(await doctor.populate(doctorPopulate));
});

const updateOwnAvailability = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id });

  if (!doctor) {
    res.status(404);
    throw new Error("Doctor profile not found for this account.");
  }

  doctor.availabilityStatus = req.body.availabilityStatus || doctor.availabilityStatus;
  if (req.body.availabilitySlots !== undefined) {
    doctor.availabilitySlots = normalizeSlots(req.body.availabilitySlots);
  }

  await doctor.save();
  res.status(200).json(await doctor.populate(doctorPopulate));
});

module.exports = {
  getDoctors,
  createDoctor,
  updateDoctor,
  updateOwnAvailability
};
