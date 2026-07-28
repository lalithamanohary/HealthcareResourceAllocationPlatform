const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema({
  totalBeds: {
    type: Number,
    required: true,
    default: 100
  },
  availableBeds: {
    type: Number,
    required: true,
    default: 80
  },
  icuBeds: {
    type: Number,
    required: true,
    default: 20
  },
  availableICU: {
    type: Number,
    required: true,
    default: 15
  },
  staffCount: {
    type: Number,
    required: true,
    default: 40
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Resource", resourceSchema);

