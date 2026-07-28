const asyncHandler = require("../middleware/asyncHandler");
const Bed = require("../models/Bed");
const Patient = require("../models/Patient");

const bedPopulate = [{ path: "assignedPatient", select: "name roomNumber status linkedUser" }];

const getBedSummary = async () => {
  const beds = await Bed.find();
  const summary = beds.reduce(
    (acc, bed) => {
      acc.total += 1;
      if (bed.status === "Available") {
        acc.available += 1;
      } else {
        acc.occupied += 1;
      }
      acc.byType[bed.bedType] = acc.byType[bed.bedType] || { total: 0, available: 0, occupied: 0 };
      acc.byType[bed.bedType].total += 1;
      acc.byType[bed.bedType][bed.status === "Available" ? "available" : "occupied"] += 1;
      return acc;
    },
    { total: 0, available: 0, occupied: 0, byType: {} }
  );
  return summary;
};

const getBeds = asyncHandler(async (req, res) => {
  const beds = await Bed.find().sort({ bedId: 1 }).populate(bedPopulate);
  const summary = await getBedSummary();
  const sanitizedBeds =
    req.user.role === "patient"
      ? beds.map((bed) => ({
          ...bed.toObject(),
          assignedPatient: null
        }))
      : beds;

  res.status(200).json({ beds: sanitizedBeds, summary });
});

const createBed = asyncHandler(async (req, res) => {
  const existing = await Bed.findOne({ bedId: req.body.bedId });
  if (existing) {
    res.status(400);
    throw new Error("Bed ID already exists.");
  }

  const bed = await Bed.create({
    bedId: req.body.bedId,
    bedType: req.body.bedType,
    status: req.body.status || "Available"
  });

  res.status(201).json(await bed.populate(bedPopulate));
});

const updateBed = asyncHandler(async (req, res) => {
  const bed = await Bed.findById(req.params.id);

  if (!bed) {
    res.status(404);
    throw new Error("Bed not found.");
  }

  if (req.body.bedType !== undefined) {
    bed.bedType = req.body.bedType;
  }

  let assignedPatient = null;
  if (req.body.assignedPatientId) {
    assignedPatient = await Patient.findById(req.body.assignedPatientId);
    if (!assignedPatient) {
      res.status(400);
      throw new Error("Assigned patient not found.");
    }

    await Bed.updateMany(
      {
        assignedPatient: assignedPatient._id,
        _id: { $ne: bed._id }
      },
      { $set: { assignedPatient: null, status: "Available" } }
    );
  }

  if (req.body.status !== undefined) {
    bed.status = req.body.status;
  }

  if (req.body.assignedPatientId !== undefined) {
    bed.assignedPatient = assignedPatient ? assignedPatient._id : null;
    bed.status = assignedPatient ? "Occupied" : "Available";
  }

  await bed.save();
  res.status(200).json(await bed.populate(bedPopulate));
});

module.exports = {
  getBeds,
  createBed,
  updateBed
};
