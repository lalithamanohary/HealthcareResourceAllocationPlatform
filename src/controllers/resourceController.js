const asyncHandler = require("../middleware/asyncHandler");
const Resource = require("../models/Resource");

const getResources = asyncHandler(async (_req, res) => {
  let resource = await Resource.findOne();

  if (!resource) {
    resource = await Resource.create({});
  }

  res.status(200).json(resource);
});

const updateResources = asyncHandler(async (req, res) => {
  let resource = await Resource.findOne();
  if (!resource) {
    resource = await Resource.create({});
  }

  const fields = ["totalBeds", "availableBeds", "icuBeds", "availableICU", "staffCount"];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      resource[field] = req.body[field];
    }
  });

  if (resource.availableBeds > resource.totalBeds) {
    res.status(400);
    throw new Error("availableBeds cannot exceed totalBeds.");
  }

  if (resource.availableICU > resource.icuBeds) {
    res.status(400);
    throw new Error("availableICU cannot exceed icuBeds.");
  }

  resource.lastUpdated = new Date();
  await resource.save();

  res.status(200).json(resource);
});

module.exports = { getResources, updateResources };

