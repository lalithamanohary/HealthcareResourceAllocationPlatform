const mongoose = require("mongoose");

const emergencySchema = new mongoose.Schema({
  level: {
    type: String,
    enum: ["Low", "Medium", "High"],
    required: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  vitals: {
    heart_rate: Number,
    systolic_bp: Number,
    oxygen_saturation: Number,
    respiratory_rate: Number
  },
  confidence: {
    type: Number
  }
});

module.exports = mongoose.model("Emergency", emergencySchema);

