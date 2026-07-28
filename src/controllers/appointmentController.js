const asyncHandler = require("../middleware/asyncHandler");
const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");

const appointmentPopulate = [
  { path: "patient", select: "name roomNumber status disease linkedUser" },
  { path: "patientUser", select: "name email role" },
  { path: "doctor", populate: { path: "user", select: "name email role" } }
];

const getDoctorForUser = async (userId) => Doctor.findOne({ user: userId }).select("_id");

const getAppointments = asyncHandler(async (req, res) => {
  const query = {};

  if (req.user.role === "patient") {
    query.patientUser = req.user._id;
  } else if (req.user.role === "doctor") {
    const doctor = await getDoctorForUser(req.user._id);
    if (!doctor) {
      return res.status(200).json([]);
    }
    query.doctor = doctor._id;
  }

  const appointments = await Appointment.find(query)
    .sort({ appointmentAt: 1 })
    .populate(appointmentPopulate);

  res.status(200).json(appointments);
});

const createAppointment = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.body.doctorId);
  if (!doctor) {
    res.status(400);
    throw new Error("Doctor not found.");
  }

  const patient = await Patient.findOne({ linkedUser: req.user._id }).select("_id");

  const appointment = await Appointment.create({
    patient: patient?._id || null,
    patientUser: req.user._id,
    doctor: doctor._id,
    appointmentAt: req.body.appointmentAt,
    reason: req.body.reason
  });

  res.status(201).json(await appointment.populate(appointmentPopulate));
});

const updateAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id).populate({
    path: "doctor",
    select: "user"
  });

  if (!appointment) {
    res.status(404);
    throw new Error("Appointment not found.");
  }

  if (
    req.user.role === "doctor" &&
    String(appointment.doctor.user) !== String(req.user._id)
  ) {
    res.status(403);
    throw new Error("Doctors can manage only their own appointments.");
  }

  if (req.body.appointmentAt !== undefined) {
    appointment.appointmentAt = req.body.appointmentAt;
  }
  if (req.body.status !== undefined) {
    appointment.status = req.body.status;
  }
  if (req.body.notes !== undefined) {
    appointment.notes = req.body.notes;
  }

  await appointment.save();
  res.status(200).json(await appointment.populate(appointmentPopulate));
});

module.exports = {
  getAppointments,
  createAppointment,
  updateAppointment
};
