const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema({
  predictedPatients: {
    type: Number,
    required: true
  },
  predictedBedsRequired: {
    type: Number,
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  }
});

module.exports = mongoose.model("Prediction", predictionSchema);

