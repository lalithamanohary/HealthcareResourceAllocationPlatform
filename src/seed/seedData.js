const { loadDemoData } = require("./loadDemoData");

const seed = async () => {
  const summary = await loadDemoData({ resetCollections: true });

  console.log("Fresh demo data inserted.");
  console.log("Credentials:");
  console.log("Admin    -> admin@healthcare.com / Admin@123");
  console.log("Doctor   -> doctor@healthcare.com / Doctor@123");
  console.log("Patient  -> patient@healthcare.com / Patient@123");
  console.log("Additional patients use password: Patient@123");
  console.log(`Users: ${summary.users}`);
  console.log(`Doctors: ${summary.doctors}`);
  console.log(`Patients: ${summary.patients}`);
  console.log(`Nurses: ${summary.nurses}`);
  console.log(`Beds: ${summary.beds}`);
  console.log(`Appointments: ${summary.appointments}`);
  console.log(`Medical Records: ${summary.records}`);
  console.log(`Emergencies: ${summary.emergencies}`);
  console.log(`Predictions: ${summary.predictions}`);
  console.log(`Resources: ${summary.resources}`);
};

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  });
