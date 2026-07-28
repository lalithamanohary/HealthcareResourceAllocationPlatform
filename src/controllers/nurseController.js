const asyncHandler = require("../middleware/asyncHandler");
const Nurse = require("../models/Nurse");
const Patient = require("../models/Patient");
const User = require("../models/User");

const nursePopulate = [
  { path: "user", select: "name email role" },
  { path: "assignedPatients", select: "name roomNumber status linkedUser" }
];

const findNurseProfileForUser = (user) =>
  Nurse.findOne({
    $or: [{ user: user._id }, { name: user.name }]
  });

const getNurses = asyncHandler(async (req, res) => {
  let query = Nurse.find().sort({ name: 1 });
  let linkedPatientId = null;

  if (req.user.role === "patient") {
    const patient = await Patient.findOne({ linkedUser: req.user._id }).select("_id");
    if (!patient) {
      return res.status(200).json([]);
    }
    linkedPatientId = String(patient._id);
    query = Nurse.find({ assignedPatients: patient._id }).sort({ name: 1 });
  } else if (req.user.role === "nurse") {
    query = Nurse.find({
      $or: [{ user: req.user._id }, { name: req.user.name }]
    }).sort({ name: 1 });
  }

  let nurses = await query.populate(nursePopulate);
  if (req.user.role === "patient") {
    nurses = nurses.map((nurse) => {
      const record = nurse.toObject();
      record.assignedPatients = (record.assignedPatients || []).filter(
        (patient) => String(patient._id) === linkedPatientId
      );
      return record;
    });
  }
  res.status(200).json(nurses);
});

const createNurse = asyncHandler(async (req, res) => {
  const existing = await Nurse.findOne({ nurseId: req.body.nurseId });
  if (existing) {
    res.status(400);
    throw new Error("Nurse ID already exists.");
  }

  let linkedUser = null;
  const userEmail = String(req.body.userEmail || "").trim().toLowerCase();
  if (userEmail) {
    linkedUser = await User.findOne({ email: userEmail, role: "nurse" }).select("_id");

    if (!linkedUser) {
      res.status(400);
      throw new Error("Nurse user account not found for the provided email.");
    }

    const linkedProfile = await Nurse.findOne({ user: linkedUser._id });
    if (linkedProfile) {
      res.status(400);
      throw new Error("This nurse user account is already linked to another nurse profile.");
    }
  }

  const nurse = await Nurse.create({
    nurseId: req.body.nurseId,
    user: linkedUser?._id || null,
    name: req.body.name,
    availabilityStatus: req.body.availabilityStatus || "Available"
  });

  res.status(201).json(await nurse.populate(nursePopulate));
});

const updateNurse = asyncHandler(async (req, res) => {
  const nurse = await Nurse.findById(req.params.id);
  if (!nurse) {
    res.status(404);
    throw new Error("Nurse not found.");
  }

  if (req.body.name !== undefined) {
    nurse.name = req.body.name;
  }
  if (req.body.userEmail !== undefined) {
    const userEmail = String(req.body.userEmail || "").trim().toLowerCase();

    if (!userEmail) {
      nurse.user = null;
    } else {
      const linkedUser = await User.findOne({ email: userEmail, role: "nurse" }).select("_id");
      if (!linkedUser) {
        res.status(400);
        throw new Error("Nurse user account not found for the provided email.");
      }

      const linkedProfile = await Nurse.findOne({
        user: linkedUser._id,
        _id: { $ne: nurse._id }
      });
      if (linkedProfile) {
        res.status(400);
        throw new Error("This nurse user account is already linked to another nurse profile.");
      }

      nurse.user = linkedUser._id;
    }
  }
  if (req.body.availabilityStatus !== undefined) {
    nurse.availabilityStatus = req.body.availabilityStatus;
  }

  await nurse.save();
  res.status(200).json(await nurse.populate(nursePopulate));
});

const updateOwnAvailability = asyncHandler(async (req, res) => {
  const nurse = await findNurseProfileForUser(req.user);

  if (!nurse) {
    res.status(404);
    throw new Error("Nurse profile not found for this account.");
  }

  nurse.availabilityStatus = req.body.availabilityStatus || nurse.availabilityStatus;
  await nurse.save();

  res.status(200).json(await nurse.populate(nursePopulate));
});

const assignPatients = asyncHandler(async (req, res) => {
  const nurse = await Nurse.findById(req.params.id);
  if (!nurse) {
    res.status(404);
    throw new Error("Nurse not found.");
  }

  const patientIds = Array.isArray(req.body.patientIds) ? req.body.patientIds : [];
  const patients = await Patient.find({ _id: { $in: patientIds } }).select("_id");

  if (patients.length !== patientIds.length) {
    res.status(400);
    throw new Error("One or more patients could not be found.");
  }

  nurse.assignedPatients = patientIds;
  await nurse.save();

  res.status(200).json(await nurse.populate(nursePopulate));
});

module.exports = {
  getNurses,
  createNurse,
  updateNurse,
  updateOwnAvailability,
  assignPatients
};
