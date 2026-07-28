const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    unique: true,
    required: true
  },
  doctorId: {
    type: String,
    unique: true,
    required: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  domain: {
    type: String,
    required: true,
    trim: true
  },
  availabilityStatus: {
    type: String,
    enum: ["Available", "Not Available"],
    default: "Available"
  },
  availabilitySlots: {
    type: [String],
    default: []
  }
});

module.exports = mongoose.model("Doctor", doctorSchema);
