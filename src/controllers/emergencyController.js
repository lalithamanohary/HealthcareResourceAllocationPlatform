const asyncHandler = require("../middleware/asyncHandler");
const Emergency = require("../models/Emergency");
const { classifyEmergency } = require("../services/mlService");

const getEmergency = asyncHandler(async (_req, res) => {
  const events = await Emergency.find().sort({ timestamp: -1 }).limit(100);
  res.status(200).json(events);
});

const createEmergency = asyncHandler(async (req, res) => {
  const { level, message, vitals } = req.body;

  if (!message) {
    res.status(400);
    throw new Error("Emergency message is required.");
  }

  let finalLevel = level;
  let confidence;
  let model;

  if (!finalLevel && vitals) {
    const classification = await classifyEmergency(vitals);
    finalLevel = classification.level;
    confidence = classification.confidence;
    model = classification.model;
  }

  if (!finalLevel) {
    finalLevel = "Medium";
  }

  const event = await Emergency.create({
    level: finalLevel,
    message,
    timestamp: new Date(),
    vitals: vitals || undefined,
    confidence
  });

  res.status(201).json({
    emergency: event,
    classification: model
      ? {
          model,
          confidence
        }
      : null
  });
});

module.exports = { getEmergency, createEmergency };

