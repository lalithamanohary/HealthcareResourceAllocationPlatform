const asyncHandler = require("../middleware/asyncHandler");
const Doctor = require("../models/Doctor");
const Bed = require("../models/Bed");
const Nurse = require("../models/Nurse");
const Appointment = require("../models/Appointment");
const MedicalRecord = require("../models/MedicalRecord");
const Patient = require("../models/Patient");

const joinList = (items) => items.filter(Boolean).join(", ");

const answerQuestion = async (user, question) => {
  const text = String(question || "").trim().toLowerCase();

  if (!text) {
    return {
      answer:
        "Ask me about doctor availability, bed availability, your appointments, your records, or assigned nurses.",
      suggestions: [
        "Which doctors are available today?",
        "What is the bed availability?",
        "When is my next appointment?"
      ]
    };
  }

  if (text.includes("doctor") && (text.includes("available") || text.includes("availability"))) {
    const doctors = await Doctor.find({ availabilityStatus: "Available" }).sort({ name: 1 });
    if (!doctors.length) {
      return { answer: "No doctors are marked available right now.", suggestions: [] };
    }
    return {
      answer: `Available doctors: ${joinList(
        doctors.map((doctor) => `${doctor.name} (${doctor.domain})`)
      )}.`,
      suggestions: ["Show appointment times", "Who is assigned to me?"]
    };
  }

  if (text.includes("bed")) {
    const beds = await Bed.find();
    const available = beds.filter((bed) => bed.status === "Available");
    return {
      answer: `${available.length} of ${beds.length} beds are currently available.`,
      suggestions: ["Show ICU availability", "Who is available today?"]
    };
  }

  if (text.includes("appointment")) {
    const query = user.role === "patient" ? { patientUser: user._id } : {};
    const appointments = await Appointment.find(query).sort({ appointmentAt: 1 }).populate({
      path: "doctor",
      select: "name domain"
    });

    if (!appointments.length) {
      return { answer: "No appointments are scheduled right now.", suggestions: [] };
    }

    const upcoming = appointments[0];
    return {
      answer: `Next appointment is on ${new Date(upcoming.appointmentAt).toLocaleString(
        "en-IN"
      )} with ${upcoming.doctor?.name || "the assigned doctor"}.`,
      suggestions: ["Show my records", "Which doctors are available?"]
    };
  }

  if (text.includes("report") || text.includes("record")) {
    if (user.role !== "patient") {
      return {
        answer: "Medical records are available in the records section where you can filter and update them.",
        suggestions: ["Show appointments", "Show available doctors"]
      };
    }

    const latestRecord = await MedicalRecord.findOne({ patientUser: user._id })
      .sort({ recordedAt: -1 })
      .populate({
        path: "doctor",
        populate: { path: "user", select: "name" }
      });

    if (!latestRecord) {
      return {
        answer: "No medical record is linked to your account yet.",
        suggestions: ["Who is my nurse?", "When is my next appointment?"]
      };
    }

    return {
      answer: `Latest report: ${latestRecord.title}. Diagnosis: ${latestRecord.diagnosis}. Prescription: ${
        latestRecord.prescription || "No prescription added yet"
      }.`,
      suggestions: ["Who is my nurse?", "When is my next appointment?"]
    };
  }

  if (text.includes("nurse")) {
    const patient = await Patient.findOne({ linkedUser: user._id }).select("_id");
    if (!patient) {
      return { answer: "No patient record is linked to this account yet.", suggestions: [] };
    }
    const nurses = await Nurse.find({ assignedPatients: patient._id });
    if (!nurses.length) {
      return { answer: "No nurse is assigned to you right now.", suggestions: [] };
    }
    return {
      answer: `Assigned nurse${nurses.length > 1 ? "s" : ""}: ${joinList(
        nurses.map((nurse) => nurse.name)
      )}.`,
      suggestions: ["Show my record", "When is my next appointment?"]
    };
  }

  return {
    answer:
      "I can answer quick questions about doctor availability, bed availability, your records, appointments, or assigned nurses.",
    suggestions: [
      "Which doctors are available today?",
      "What is the bed availability?",
      "Show my latest report"
    ]
  };
};

const askAssistant = asyncHandler(async (req, res) => {
  const result = await answerQuestion(req.user, req.body.question);
  res.status(200).json(result);
});

module.exports = { askAssistant };
