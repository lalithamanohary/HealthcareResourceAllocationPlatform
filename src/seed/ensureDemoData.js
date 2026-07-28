const { loadDemoData } = require("./loadDemoData");

const ensureDemoData = async () => {
  const summary = await loadDemoData({ resetCollections: false });

  console.log("Demo data ensured without clearing existing collections.");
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

ensureDemoData()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Ensuring demo data failed:", error);
    process.exit(1);
  });
