const mongoose = require("mongoose");

const bedSchema = new mongoose.Schema({
  bedId: {
    type: String,
    unique: true,
    required: true,
    trim: true
  },
  bedType: {
    type: String,
    enum: ["ICU", "General", "Recovery", "Emergency"],
    required: true
  },
  status: {
    type: String,
    enum: ["Available", "Occupied"],
    default: "Available"
  },
  assignedPatient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Patient",
    default: null
  }
});

module.exports = mongoose.model("Bed", bedSchema);
