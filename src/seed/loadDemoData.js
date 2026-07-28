require("dotenv").config();

const connectDB = require("../config/db");
const User = require("../models/User");
const Patient = require("../models/Patient");
const Resource = require("../models/Resource");
const Emergency = require("../models/Emergency");
const Prediction = require("../models/Prediction");
const Doctor = require("../models/Doctor");
const Bed = require("../models/Bed");
const Nurse = require("../models/Nurse");
const Appointment = require("../models/Appointment");
const MedicalRecord = require("../models/MedicalRecord");

const doctorProfiles = [
  {
    doctorId: "DOC-001",
    name: "Dr. Priya",
    email: "doctor@healthcare.com",
    password: "Doctor@123",
    role: "doctor",
    domain: "General Medicine",
    availabilityStatus: "Available",
    availabilitySlots: ["09:00-11:00", "16:00-18:00"]
  },
  {
    doctorId: "DOC-002",
    name: "Dr. Arjun Mehta",
    email: "doctor2@healthcare.com",
    password: "Doctor@123",
    role: "doctor",
    domain: "Cardiology",
    availabilityStatus: "Available",
    availabilitySlots: ["10:00-13:00"]
  },
  {
    doctorId: "DOC-003",
    name: "Dr. Neha Verma",
    email: "doctor3@healthcare.com",
    password: "Doctor@123",
    role: "doctor",
    domain: "Neurology",
    availabilityStatus: "Not Available",
    availabilitySlots: ["14:00-17:00"]
  }
];

const patientProfiles = [
  ["Rahul Patient", "patient@healthcare.com", 33, "Male", "Viral Fever", "A-112", "Admitted", "Stable condition. Hydration, rest, and follow-up temperature checks advised.", "doctor@healthcare.com"],
  ["Asha Singh", "patient01@healthcare.com", 42, "Female", "Dengue", "B-204", "Admitted", "Under observation. Platelet count improving with supportive care.", "doctor@healthcare.com"],
  ["Karan Das", "patient02@healthcare.com", 58, "Male", "Pneumonia", "ICU-03", "Critical", "Requires oxygen support and close respiratory monitoring.", "doctor2@healthcare.com"],
  ["Meera Joshi", "patient03@healthcare.com", 27, "Female", "Typhoid", "A-205", "Admitted", "Fever trending down. Oral intake improving.", "doctor@healthcare.com"],
  ["Vikram Rao", "patient04@healthcare.com", 61, "Male", "Diabetes Complication", "B-118", "Critical", "Blood sugar stabilized. Kidney function watch continues.", "doctor2@healthcare.com"],
  ["Sneha Iyer", "patient05@healthcare.com", 35, "Female", "Migraine", "C-309", "Admitted", "Neurology review done. Pain reduced after medication.", "doctor3@healthcare.com"],
  ["Imran Khan", "patient06@healthcare.com", 46, "Male", "Asthma", "B-225", "Admitted", "Breathing improved after nebulization and steroid plan.", "doctor@healthcare.com"],
  ["Pooja Nair", "patient07@healthcare.com", 29, "Female", "Fracture", "O-014", "Admitted", "Post-cast observation. Mobility support advised.", "doctor2@healthcare.com"],
  ["Suresh Pillai", "patient08@healthcare.com", 54, "Male", "Cardiac Observation", "CCU-02", "Critical", "Telemetry ongoing. Responding well to medication.", "doctor2@healthcare.com"],
  ["Anita Roy", "patient09@healthcare.com", 39, "Female", "Gallbladder Infection", "S-107", "Admitted", "Antibiotics started. Surgical review pending.", "doctor@healthcare.com"],
  ["Dev Patel", "patient10@healthcare.com", 22, "Male", "Appendicitis", "S-115", "Admitted", "Post-operative recovery is stable.", "doctor@healthcare.com"],
  ["Farah Ali", "patient11@healthcare.com", 31, "Female", "Anemia", "B-132", "Admitted", "Iron therapy in progress. Energy level improving.", "doctor3@healthcare.com"],
  ["Rohan Gupta", "patient12@healthcare.com", 49, "Male", "Hypertension", "A-126", "Admitted", "Blood pressure controlled. Daily monitoring continues.", "doctor2@healthcare.com"],
  ["Lakshmi Menon", "patient13@healthcare.com", 57, "Female", "Kidney Stone", "U-011", "Discharged", "Pain resolved after procedure. Follow-up scheduled.", "doctor3@healthcare.com"],
  ["Nitin Sharma", "patient14@healthcare.com", 44, "Male", "Food Poisoning", "A-119", "Admitted", "Hydration restored. Observation for another 24 hours.", "doctor@healthcare.com"]
].map(
  ([
    name,
    email,
    age,
    gender,
    disease,
    roomNumber,
    status,
    reportSummary,
    doctorEmail
  ]) => ({
    name,
    email,
    age,
    gender,
    disease,
    roomNumber,
    status,
    reportSummary,
    doctorEmail
  })
);

const nurseProfiles = [
  ["NUR-001", "Nurse Alisha", "Available", ["patient@healthcare.com", "patient01@healthcare.com"]],
  ["NUR-002", "Nurse Bhavna", "Available", ["patient02@healthcare.com", "patient04@healthcare.com"]],
  ["NUR-003", "Nurse Chitra", "Not Available", ["patient03@healthcare.com", "patient05@healthcare.com"]],
  ["NUR-004", "Nurse Deepa", "Available", ["patient06@healthcare.com", "patient07@healthcare.com", "patient09@healthcare.com"]],
  ["NUR-005", "Nurse Esha", "Available", ["patient08@healthcare.com", "patient10@healthcare.com"]],
  ["NUR-006", "Nurse Farida", "Not Available", ["patient11@healthcare.com", "patient12@healthcare.com", "patient14@healthcare.com"]]
].map(([nurseId, name, availabilityStatus, patientEmails]) => ({
  nurseId,
  name,
  availabilityStatus,
  patientEmails
}));

const bedTemplates = [
  ["BED-ICU-01", "ICU", "Occupied", "patient02@healthcare.com"],
  ["BED-ICU-02", "ICU", "Occupied", "patient08@healthcare.com"],
  ["BED-ICU-03", "ICU", "Available", null],
  ["BED-ICU-04", "ICU", "Available", null],
  ["BED-GEN-01", "General", "Occupied", "patient@healthcare.com"],
  ["BED-GEN-02", "General", "Occupied", "patient01@healthcare.com"],
  ["BED-GEN-03", "General", "Occupied", "patient03@healthcare.com"],
  ["BED-GEN-04", "General", "Occupied", "patient06@healthcare.com"],
  ["BED-GEN-05", "General", "Occupied", "patient09@healthcare.com"],
  ["BED-GEN-06", "General", "Occupied", "patient10@healthcare.com"],
  ["BED-GEN-07", "General", "Available", null],
  ["BED-GEN-08", "General", "Available", null],
  ["BED-REC-01", "Recovery", "Occupied", "patient07@healthcare.com"],
  ["BED-REC-02", "Recovery", "Occupied", "patient13@healthcare.com"],
  ["BED-REC-03", "Recovery", "Available", null],
  ["BED-EMR-01", "Emergency", "Occupied", "patient04@healthcare.com"],
  ["BED-EMR-02", "Emergency", "Occupied", "patient14@healthcare.com"],
  ["BED-EMR-03", "Emergency", "Available", null]
].map(([bedId, bedType, status, patientEmail]) => ({
  bedId,
  bedType,
  status,
  patientEmail
}));

const appointmentTemplates = [
  ["patient@healthcare.com", "doctor@healthcare.com", "2026-05-01T09:30:00Z", "Fever review", "Scheduled", ""],
  ["patient01@healthcare.com", "doctor@healthcare.com", "2026-05-01T10:00:00Z", "Platelet follow-up", "Scheduled", ""],
  ["patient02@healthcare.com", "doctor2@healthcare.com", "2026-05-01T11:15:00Z", "Respiratory assessment", "Scheduled", ""],
  ["patient03@healthcare.com", "doctor@healthcare.com", "2026-05-02T09:45:00Z", "Discharge review", "Completed", "Vitals stable."],
  ["patient04@healthcare.com", "doctor2@healthcare.com", "2026-05-02T13:00:00Z", "Blood sugar management", "Scheduled", ""],
  ["patient05@healthcare.com", "doctor3@healthcare.com", "2026-05-03T14:30:00Z", "Neurology consult", "Scheduled", ""],
  ["patient06@healthcare.com", "doctor@healthcare.com", "2026-05-03T16:00:00Z", "Asthma control review", "Scheduled", ""],
  ["patient07@healthcare.com", "doctor2@healthcare.com", "2026-05-04T09:00:00Z", "Orthopedic check", "Scheduled", ""],
  ["patient08@healthcare.com", "doctor2@healthcare.com", "2026-05-04T12:30:00Z", "Cardiac telemetry review", "Scheduled", ""],
  ["patient09@healthcare.com", "doctor@healthcare.com", "2026-05-05T10:45:00Z", "Gallbladder review", "Scheduled", ""],
  ["patient10@healthcare.com", "doctor@healthcare.com", "2026-05-05T15:00:00Z", "Post-op wound check", "Completed", "Healing well."],
  ["patient11@healthcare.com", "doctor3@healthcare.com", "2026-05-06T11:30:00Z", "Hemoglobin review", "Scheduled", ""],
  ["patient12@healthcare.com", "doctor2@healthcare.com", "2026-05-06T13:30:00Z", "BP medication adjustment", "Scheduled", ""],
  ["patient13@healthcare.com", "doctor3@healthcare.com", "2026-05-07T09:15:00Z", "Procedure follow-up", "Cancelled", "Patient discharged."],
  ["patient14@healthcare.com", "doctor@healthcare.com", "2026-05-07T10:30:00Z", "Hydration follow-up", "Scheduled", ""]
].map(([patientEmail, doctorEmail, appointmentAt, reason, status, notes]) => ({
  patientEmail,
  doctorEmail,
  appointmentAt: new Date(appointmentAt),
  reason,
  status,
  notes
}));

const recordTemplates = [
  ["patient@healthcare.com", "doctor@healthcare.com", "Initial Admission", "Viral fever with dehydration", "ORS and paracetamol", "Monitor temperature every 6 hours.", "2026-04-26T09:00:00Z"],
  ["patient01@healthcare.com", "doctor@healthcare.com", "Hematology Update", "Dengue under improving trend", "Fluid support and CBC review", "Platelets improved over last 24 hours.", "2026-04-22T08:30:00Z"],
  ["patient02@healthcare.com", "doctor2@healthcare.com", "ICU Respiratory Note", "Pneumonia with oxygen dependency", "Antibiotics and oxygen therapy", "Close pulmonary observation required.", "2026-04-24T11:00:00Z"],
  ["patient03@healthcare.com", "doctor@healthcare.com", "Typhoid Review", "Fever responding to antibiotics", "Continue antibiotics", "Prepare for discharge if afebrile tomorrow.", "2026-04-23T10:15:00Z"],
  ["patient04@healthcare.com", "doctor2@healthcare.com", "Metabolic Review", "Diabetic complication with renal watch", "Insulin adjustment", "Renal function panel ordered.", "2026-04-24T13:00:00Z"],
  ["patient05@healthcare.com", "doctor3@healthcare.com", "Neurology Consult", "Migraine episode controlled", "Migraine prophylaxis", "Avoid trigger exposure and track pain level.", "2026-04-24T14:40:00Z"],
  ["patient06@healthcare.com", "doctor@healthcare.com", "Pulmonary Follow-up", "Asthma flare improving", "Inhaler regimen and steroid taper", "Review breathing pattern tomorrow.", "2026-04-25T09:50:00Z"],
  ["patient07@healthcare.com", "doctor2@healthcare.com", "Orthopedic Progress", "Stable fracture recovery", "Pain management and rest", "Support assisted walking from day 3.", "2026-04-25T12:10:00Z"],
  ["patient08@healthcare.com", "doctor2@healthcare.com", "Cardiac Monitoring", "Observation for arrhythmia", "Telemetry and cardiac meds", "Monitor overnight telemetry report.", "2026-04-25T17:00:00Z"],
  ["patient09@healthcare.com", "doctor@healthcare.com", "Surgery Review", "Gallbladder infection controlled", "IV antibiotics", "Surgical team to reassess next morning.", "2026-04-26T08:45:00Z"],
  ["patient10@healthcare.com", "doctor@healthcare.com", "Post-Operative Note", "Appendectomy recovery stable", "Antibiotics and wound care", "Discharge plan in 48 hours.", "2026-04-26T11:25:00Z"],
  ["patient11@healthcare.com", "doctor3@healthcare.com", "Hematology Note", "Iron deficiency anemia", "Iron supplementation", "Nutritional follow-up advised.", "2026-04-26T15:20:00Z"],
  ["patient12@healthcare.com", "doctor2@healthcare.com", "Hypertension Review", "BP improving on medication", "Continue antihypertensives", "Salt restriction counselling completed.", "2026-04-27T09:35:00Z"],
  ["patient13@healthcare.com", "doctor3@healthcare.com", "Urology Discharge", "Kidney stone managed", "Hydration and pain medication", "Follow-up after one week.", "2026-04-27T12:00:00Z"],
  ["patient14@healthcare.com", "doctor@healthcare.com", "Gastro Review", "Food poisoning symptoms settling", "ORS and probiotics", "Observe for one more night.", "2026-04-27T18:00:00Z"]
].map(([patientEmail, doctorEmail, title, diagnosis, prescription, notes, recordedAt]) => ({
  patientEmail,
  doctorEmail,
  title,
  diagnosis,
  prescription,
  notes,
  recordedAt: new Date(recordedAt)
}));

const emergencyTemplates = [
  ["Medium", "Ambulance delay due to traffic congestion near east gate.", "2026-04-16T08:30:00Z", 108, 108, 95, 20, 0.72],
  ["Low", "Minor slip-and-fall reported in outpatient corridor.", "2026-04-16T11:05:00Z", 84, 122, 98, 17, 0.84],
  ["High", "ICU overload from respiratory distress admissions.", "2026-04-17T06:45:00Z", 138, 88, 86, 30, 0.96],
  ["Medium", "Short oxygen cylinder supply in ward B.", "2026-04-18T09:20:00Z", 112, 102, 93, 24, 0.78],
  ["Low", "Wheelchair assistance delay reported at main lobby.", "2026-04-18T13:40:00Z", 78, 124, 99, 16, 0.81],
  ["High", "Emergency cesarean preparation triggered in labor room.", "2026-04-19T03:10:00Z", 132, 92, 91, 29, 0.94],
  ["Medium", "CT scan room downtime affecting patient movement.", "2026-04-20T10:50:00Z", 104, 110, 96, 19, 0.69],
  ["Low", "Visitor crowd management alert during evening hours.", "2026-04-21T17:25:00Z", 82, 128, 99, 15, 0.76],
  ["High", "Multiple trauma arrivals after highway collision.", "2026-04-22T19:05:00Z", 145, 85, 88, 31, 0.98],
  ["Medium", "Power fluctuation reported in diagnostic wing.", "2026-04-23T07:35:00Z", 109, 104, 94, 23, 0.71],
  ["Low", "Lab sample pickup delay from ward A.", "2026-04-24T12:55:00Z", 80, 121, 98, 17, 0.74],
  ["High", "Severe allergic reaction case moved to ICU triage.", "2026-04-25T14:15:00Z", 136, 89, 87, 28, 0.95],
  ["Medium", "High fever cluster reported in pediatric bay.", "2026-04-26T16:10:00Z", 116, 101, 93, 22, 0.82],
  ["Low", "Delayed discharge paperwork causing bed turnover lag.", "2026-04-27T09:05:00Z", 76, 126, 99, 16, 0.68],
  ["High", "Possible stroke case rushed from OPD to emergency.", "2026-04-28T05:40:00Z", 141, 87, 89, 29, 0.97]
].map(
  ([
    level,
    message,
    timestamp,
    heart_rate,
    systolic_bp,
    oxygen_saturation,
    respiratory_rate,
    confidence
  ]) => ({
    level,
    message,
    timestamp: new Date(timestamp),
    vitals: {
      heart_rate,
      systolic_bp,
      oxygen_saturation,
      respiratory_rate
    },
    confidence
  })
);

const predictionTemplates = [
  [44, 33, "2026-04-29"],
  [47, 36, "2026-04-30"],
  [49, 37, "2026-05-01"],
  [52, 39, "2026-05-02"],
  [50, 38, "2026-05-03"],
  [54, 41, "2026-05-04"],
  [57, 43, "2026-05-05"],
  [53, 40, "2026-05-06"],
  [55, 42, "2026-05-07"],
  [58, 44, "2026-05-08"],
  [60, 45, "2026-05-09"],
  [56, 42, "2026-05-10"],
  [59, 45, "2026-05-11"],
  [61, 46, "2026-05-12"],
  [63, 48, "2026-05-13"]
].map(([predictedPatients, predictedBedsRequired, date]) => ({
  predictedPatients,
  predictedBedsRequired,
  date: new Date(date)
}));

const findOrCreateUser = async (profile) => {
  let user = await User.findOne({ email: profile.email });
  if (!user) {
    user = await User.create(profile);
    return user;
  }

  const nextName = profile.name;
  if (user.name !== nextName || user.role !== profile.role) {
    user.name = nextName;
    user.role = profile.role;
    await user.save();
  }

  return user;
};

const ensureUsers = async () => {
  const admin = await findOrCreateUser({
    name: "Admin User",
    email: "admin@healthcare.com",
    password: "Admin@123",
    role: "admin"
  });

  const doctorUsers = new Map();
  for (const profile of doctorProfiles) {
    const user = await findOrCreateUser(profile);
    doctorUsers.set(profile.email, user);
  }

  const patientUsers = new Map();
  for (const profile of patientProfiles) {
    const user = await findOrCreateUser({
      name: profile.name,
      email: profile.email,
      password: "Patient@123",
      role: "patient"
    });
    patientUsers.set(profile.email, user);
  }

  return { admin, doctorUsers, patientUsers };
};

const ensureDoctorProfiles = async (doctorUsers) => {
  const doctorMap = new Map();

  for (const profile of doctorProfiles) {
    const user = doctorUsers.get(profile.email);
    let doctor = await Doctor.findOne({ doctorId: profile.doctorId });
    if (!doctor) {
      doctor = await Doctor.findOne({ user: user._id });
    }

    const payload = {
      user: user._id,
      doctorId: profile.doctorId,
      name: profile.name,
      domain: profile.domain,
      availabilityStatus: profile.availabilityStatus,
      availabilitySlots: profile.availabilitySlots
    };

    if (!doctor) {
      doctor = await Doctor.create(payload);
    } else {
      Object.assign(doctor, payload);
      await doctor.save();
    }

    doctorMap.set(profile.email, doctor);
  }

  return doctorMap;
};

const ensureResources = async () => {
  const totalBeds = bedTemplates.length;
  const availableBeds = bedTemplates.filter((bed) => bed.status === "Available").length;
  const icuBeds = bedTemplates.filter((bed) => bed.bedType === "ICU").length;
  const availableICU = bedTemplates.filter(
    (bed) => bed.bedType === "ICU" && bed.status === "Available"
  ).length;

  let resource = await Resource.findOne();
  const payload = {
    totalBeds,
    availableBeds,
    icuBeds,
    availableICU,
    staffCount: doctorProfiles.length + nurseProfiles.length + 18
  };

  if (!resource) {
    resource = await Resource.create(payload);
  } else {
    Object.assign(resource, payload);
    resource.lastUpdated = new Date();
    await resource.save();
  }

  return resource;
};

const ensurePatients = async (doctorUsers, patientUsers) => {
  const patientMap = new Map();

  for (let index = 0; index < patientProfiles.length; index += 1) {
    const profile = patientProfiles[index];
    const linkedUser = patientUsers.get(profile.email);
    const doctorUser = doctorUsers.get(profile.doctorEmail);

    let patient = await Patient.findOne({ linkedUser: linkedUser._id });
    if (!patient) {
      patient = await Patient.findOne({ name: profile.name });
    }

    const payload = {
      name: profile.name,
      age: profile.age,
      gender: profile.gender,
      disease: profile.disease,
      linkedUser: linkedUser._id,
      doctorAssigned: doctorUser?._id || null,
      roomNumber: profile.roomNumber,
      reportSummary: profile.reportSummary,
      admissionDate: new Date(2026, 3, 15 + index),
      status: profile.status
    };

    if (!patient) {
      patient = await Patient.create(payload);
    } else {
      Object.assign(patient, payload);
      await patient.save();
    }

    patientMap.set(profile.email, patient);
  }

  return patientMap;
};

const ensureBeds = async (patientMap) => {
  for (const template of bedTemplates) {
    let bed = await Bed.findOne({ bedId: template.bedId });
    const patient = template.patientEmail ? patientMap.get(template.patientEmail) : null;
    const payload = {
      bedId: template.bedId,
      bedType: template.bedType,
      status: patient ? "Occupied" : template.status,
      assignedPatient: patient?._id || null
    };

    if (!bed) {
      bed = await Bed.create(payload);
    } else {
      Object.assign(bed, payload);
      await bed.save();
    }
  }
};

const ensureNurses = async (patientMap) => {
  for (const template of nurseProfiles) {
    let nurse = await Nurse.findOne({ nurseId: template.nurseId });
    const assignedPatients = template.patientEmails
      .map((email) => patientMap.get(email)?._id)
      .filter(Boolean);

    const payload = {
      nurseId: template.nurseId,
      name: template.name,
      availabilityStatus: template.availabilityStatus,
      assignedPatients
    };

    if (!nurse) {
      nurse = await Nurse.create(payload);
    } else {
      Object.assign(nurse, payload);
      await nurse.save();
    }
  }
};

const ensureAppointments = async (doctorMap, patientMap, patientUsers) => {
  for (const template of appointmentTemplates) {
    const patient = patientMap.get(template.patientEmail);
    const patientUser = patientUsers.get(template.patientEmail);
    const doctor = doctorMap.get(template.doctorEmail);

    const query = {
      patientUser: patientUser._id,
      appointmentAt: template.appointmentAt
    };

    const payload = {
      patient: patient?._id || null,
      patientUser: patientUser._id,
      doctor: doctor._id,
      appointmentAt: template.appointmentAt,
      reason: template.reason,
      status: template.status,
      notes: template.notes
    };

    const existing = await Appointment.findOne(query);
    if (!existing) {
      await Appointment.create(payload);
    } else {
      Object.assign(existing, payload);
      await existing.save();
    }
  }
};

const buildReportSummary = (record) => [record.title, record.diagnosis, record.prescription]
  .filter(Boolean)
  .join(". ");

const ensureMedicalRecords = async (doctorMap, patientMap, patientUsers) => {
  for (const template of recordTemplates) {
    const patient = patientMap.get(template.patientEmail);
    const patientUser = patientUsers.get(template.patientEmail);
    const doctor = doctorMap.get(template.doctorEmail);

    const query = {
      patient: patient._id,
      title: template.title,
      recordedAt: template.recordedAt
    };

    const payload = {
      patient: patient._id,
      patientUser: patientUser._id,
      doctor: doctor._id,
      title: template.title,
      diagnosis: template.diagnosis,
      prescription: template.prescription,
      notes: template.notes,
      recordedAt: template.recordedAt
    };

    const existing = await MedicalRecord.findOne(query);
    let record = existing;
    if (!record) {
      record = await MedicalRecord.create(payload);
    } else {
      Object.assign(record, payload);
      await record.save();
    }

    patient.reportSummary = buildReportSummary(record);
    await patient.save();
  }
};

const ensureEmergencies = async () => {
  const existingMessages = new Set(await Emergency.distinct("message"));
  const toCreate = emergencyTemplates.filter((item) => !existingMessages.has(item.message));
  if (toCreate.length > 0) {
    await Emergency.insertMany(toCreate);
  }
};

const ensurePredictions = async () => {
  const existingDates = new Set(
    (await Prediction.find({}, { date: 1, _id: 0 })).map((item) =>
      item.date.toISOString().slice(0, 10)
    )
  );
  const toCreate = predictionTemplates.filter(
    (item) => !existingDates.has(item.date.toISOString().slice(0, 10))
  );

  if (toCreate.length > 0) {
    await Prediction.insertMany(toCreate);
  }
};

const getSummary = async () => ({
  users: await User.countDocuments(),
  doctors: await Doctor.countDocuments(),
  patients: await Patient.countDocuments(),
  nurses: await Nurse.countDocuments(),
  beds: await Bed.countDocuments(),
  appointments: await Appointment.countDocuments(),
  records: await MedicalRecord.countDocuments(),
  emergencies: await Emergency.countDocuments(),
  predictions: await Prediction.countDocuments(),
  resources: await Resource.countDocuments()
});

const loadDemoData = async ({ resetCollections = false } = {}) => {
  await connectDB();

  if (resetCollections) {
    await Promise.all([
      User.deleteMany({}),
      Doctor.deleteMany({}),
      Patient.deleteMany({}),
      Nurse.deleteMany({}),
      Bed.deleteMany({}),
      Appointment.deleteMany({}),
      MedicalRecord.deleteMany({}),
      Resource.deleteMany({}),
      Emergency.deleteMany({}),
      Prediction.deleteMany({})
    ]);
  }

  const { doctorUsers, patientUsers } = await ensureUsers();
  const doctorMap = await ensureDoctorProfiles(doctorUsers);
  const patientMap = await ensurePatients(doctorUsers, patientUsers);

  await ensureResources();
  await ensureBeds(patientMap);
  await ensureNurses(patientMap);
  await ensureAppointments(doctorMap, patientMap, patientUsers);
  await ensureMedicalRecords(doctorMap, patientMap, patientUsers);
  await ensureEmergencies();
  await ensurePredictions();

  return getSummary();
};

module.exports = { loadDemoData };
