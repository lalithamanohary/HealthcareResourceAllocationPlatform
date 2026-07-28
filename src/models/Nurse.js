const mongoose = require("mongoose");

const nurseSchema = new mongoose.Schema({
  nurseId: {
    type: String,
    unique: true,
    required: true,
    trim: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  availabilityStatus: {
    type: String,
    enum: ["Available", "Not Available"],
    default: "Available"
  },
  assignedPatients: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient"
    }
  ]
});

module.exports = mongoose.model("Nurse", nurseSchema);
