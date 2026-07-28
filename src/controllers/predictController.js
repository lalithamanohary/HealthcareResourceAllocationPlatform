const asyncHandler = require("../middleware/asyncHandler");
const Prediction = require("../models/Prediction");
const Resource = require("../models/Resource");
const { predictDemand } = require("../services/mlService");

const getPredictions = asyncHandler(async (_req, res) => {
  const predictions = await Prediction.find().sort({ date: -1 }).limit(60);
  res.status(200).json(predictions);
});

const createPrediction = asyncHandler(async (req, res) => {
  const history = Array.isArray(req.body.history) ? req.body.history : [];
  const mlResult = await predictDemand(history);

  const predictedPatients = Number(
    mlResult.predicted_patients ?? mlResult.predictedPatients ?? 0
  );
  const predictedBedsRequired = Math.max(1, Math.ceil(predictedPatients * 0.75));
  const date = req.body.date ? new Date(req.body.date) : new Date();

  const prediction = await Prediction.create({
    predictedPatients,
    predictedBedsRequired,
    date
  });

  const resources = await Resource.findOne();
  const alerts = [];

  if (resources) {
    if (resources.availableBeds < 10) {
      alerts.push("Available beds are below safety threshold.");
    }
    if (resources.availableICU <= 0) {
      alerts.push("ICU capacity is full.");
    }
    if (predictedBedsRequired > resources.availableBeds) {
      alerts.push("Predicted demand exceeds currently available beds.");
    }
  }

  res.status(201).json({
    prediction,
    alerts,
    model: mlResult.model || "lstm"
  });
});

module.exports = { getPredictions, createPrediction };

