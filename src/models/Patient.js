const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  age: {
    type: Number,
    required: true,
    min: 0
  },
  gender: {
    type: String,
    required: true,
    enum: ["Male", "Female", "Other"]
  },
  disease: {
    type: String,
    required: true,
    trim: true
  },
  linkedUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    unique: true,
    sparse: true
  },
  doctorAssigned: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: false
  },
  roomNumber: {
    type: String,
    trim: true,
    default: ""
  },
  reportSummary: {
    type: String,
    trim: true,
    default: ""
  },
  admissionDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ["Admitted", "Critical", "Discharged"],
    default: "Admitted"
  }
});

module.exports = mongoose.model("Patient", patientSchema);
