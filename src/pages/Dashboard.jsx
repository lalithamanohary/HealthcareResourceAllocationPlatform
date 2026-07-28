import { useEffect, useMemo, useState } from "react";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Title,
  Tooltip
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";

import AlertBanner from "../components/AlertBanner";
import KpiCard from "../components/KpiCard";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const formatDateLabel = (value) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short"
  });

const Dashboard = () => {
  const { user } = useAuth();
  const [resources, setResources] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [emergency, setEmergency] = useState([]);
  const [patientRecord, setPatientRecord] = useState(null);
  const [patientNurses, setPatientNurses] = useState([]);
  const [patientAppointments, setPatientAppointments] = useState([]);
  const [nurseProfile, setNurseProfile] = useState(null);
  const [patientCount, setPatientCount] = useState(0);
  const [alerts, setAlerts] = useState([]);
  const [lastRefreshed, setLastRefreshed] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [predicting, setPredicting] = useState(false);

  const fetchDashboardData = async () => {
    setError("");
    try {
      if (user.role === "patient") {
        const [patientResponse, nurseResponse, appointmentResponse] = await Promise.all([
          api.get("/patients/me"),
          api.get("/nurses"),
          api.get("/appointments")
        ]);
        setPatientRecord(patientResponse.data);
        setPatientNurses(nurseResponse.data || []);
        setPatientAppointments(appointmentResponse.data || []);
        setLastRefreshed(new Date());
        setAlerts([]);
        return;
      }

      if (user.role === "nurse") {
        const [resourcesResponse, predictionResponse, nurseResponse] = await Promise.all([
          api.get("/resources"),
          api.get("/predict"),
          api.get("/nurses")
        ]);

        setResources(resourcesResponse.data);
        setPredictions(predictionResponse.data || []);
        setNurseProfile((nurseResponse.data || [])[0] || null);
        setEmergency([]);
        setPatientCount(0);
        setAlerts([]);
        setLastRefreshed(new Date());
        return;
      }

      const baseRequests = [api.get("/resources"), api.get("/predict")];

      if (user.role === "admin" || user.role === "doctor") {
        baseRequests.push(api.get("/emergency"), api.get("/patients"));
      }

      const response = await Promise.all(baseRequests);
      const resourcesData = response[0].data;
      const predictionsData = response[1].data || [];

      setResources(resourcesData);
      setPredictions(predictionsData);

      const computedAlerts = [];
      if (resourcesData.availableBeds < 10) {
        computedAlerts.push({
          level: "warning",
          message: `Available beds are low (${resourcesData.availableBeds} beds left).`
        });
      }
      if (resourcesData.availableICU <= 0) {
        computedAlerts.push({
          level: "danger",
          message: "ICU capacity is full. Immediate action needed."
        });
      }

      if (response[2]?.data) {
        const emergencyData = response[2].data || [];
        setEmergency(emergencyData);
        if (emergencyData[0]?.level === "High") {
          computedAlerts.push({
            level: "danger",
            message: `High emergency: ${emergencyData[0].message}`
          });
        }
      }

      if (response[3]?.data) {
        setPatientCount(response[3].data.length || 0);
      }

      const latestPrediction = predictionsData[0];
      if (latestPrediction && latestPrediction.predictedBedsRequired > resourcesData.availableBeds) {
        computedAlerts.push({
          level: "warning",
          message: "Predicted beds required exceeds currently available beds."
        });
      }

      setAlerts(computedAlerts);
      setLastRefreshed(new Date());
    } catch (apiError) {
      if (user.role === "patient") {
        setPatientRecord(null);
        setPatientNurses([]);
        setPatientAppointments([]);
      } else if (user.role === "nurse") {
        setNurseProfile(null);
      }
      setError(apiError.response?.data?.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchDashboardData();

    const interval = setInterval(fetchDashboardData, 15000);
    return () => clearInterval(interval);
  }, [user.role]);

  const lineData = useMemo(() => {
    const sorted = [...predictions].sort((a, b) => new Date(a.date) - new Date(b.date));
    return {
      labels: sorted.map((item) => formatDateLabel(item.date)),
      datasets: [
        {
          label: "Predicted Patients",
          data: sorted.map((item) => item.predictedPatients),
          borderColor: "#0f80c4",
          backgroundColor: "rgba(25, 159, 230, 0.15)",
          fill: true,
          tension: 0.35,
          pointRadius: 3
        }
      ]
    };
  }, [predictions]);

  const barData = useMemo(() => {
    if (!resources) {
      return { labels: [], datasets: [] };
    }

    const usedBeds = Math.max(resources.totalBeds - resources.availableBeds, 0);
    const usedICU = Math.max(resources.icuBeds - resources.availableICU, 0);

    return {
      labels: ["Beds", "ICU"],
      datasets: [
        {
          label: "Used",
          data: [usedBeds, usedICU],
          backgroundColor: "rgba(22, 163, 74, 0.7)"
        },
        {
          label: "Available",
          data: [resources.availableBeds, resources.availableICU],
          backgroundColor: "rgba(14, 116, 144, 0.7)"
        }
      ]
    };
  }, [resources]);

  const runPrediction = async () => {
    setPredicting(true);
    try {
      const history = [...predictions]
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .map((item) => item.predictedPatients);
      await api.post("/predict", { history });
      await fetchDashboardData();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Prediction request failed.");
    } finally {
      setPredicting(false);
    }
  };

  if (loading) {
    return <div className="text-slate-600">Loading dashboard...</div>;
  }

  if (user.role === "patient") {
    return (
      <div className="space-y-6">
        <section className="panel p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">My Care Summary</h1>
              <p className="text-sm text-slate-500">
                View your assigned doctor, room details, admission status, and latest report.
              </p>
              {lastRefreshed && (
                <p className="mt-1 text-xs text-slate-400">
                  Last refreshed: {lastRefreshed.toLocaleTimeString("en-IN")}
                </p>
              )}
            </div>
          </div>
        </section>

        {error && <AlertBanner level="danger" message={error} />}

        {patientRecord ? (
          <>
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <article className="panel p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Doctor Assigned</p>
                <p className="mt-2 text-lg font-semibold text-slate-800">
                  {patientRecord.doctorAssigned?.name || "To be assigned"}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {patientRecord.doctorAssigned?.email || "Hospital desk will update this soon."}
                </p>
              </article>

              <article className="panel p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Room Number</p>
                <p className="mt-2 text-lg font-semibold text-slate-800">
                  {patientRecord.roomNumber || "Not allocated yet"}
                </p>
                <p className="mt-1 text-sm text-slate-500">Current room or ward assignment</p>
              </article>

              <article className="panel p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Current Status</p>
                <p className="mt-2 text-lg font-semibold text-slate-800">{patientRecord.status}</p>
                <p className="mt-1 text-sm text-slate-500">{patientRecord.disease}</p>
              </article>

              <article className="panel p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Admission Date</p>
                <p className="mt-2 text-lg font-semibold text-slate-800">
                  {new Date(patientRecord.admissionDate).toLocaleDateString("en-IN")}
                </p>
                <p className="mt-1 text-sm text-slate-500">Patient record on file</p>
              </article>
            </section>

            <section className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
              <article className="panel p-5">
                <h2 className="text-lg font-semibold text-slate-800">Latest Report</h2>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {patientRecord.reportSummary || "Your latest report has not been added yet."}
                </p>
              </article>

              <article className="panel p-5">
                <h2 className="text-lg font-semibold text-slate-800">Quick Details</h2>
                <dl className="mt-4 space-y-3 text-sm text-slate-600">
                  <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                    <dt className="font-medium text-slate-500">Patient name</dt>
                    <dd className="text-right font-semibold text-slate-800">{patientRecord.name}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                    <dt className="font-medium text-slate-500">Age / Gender</dt>
                    <dd className="text-right font-semibold text-slate-800">
                      {patientRecord.age} / {patientRecord.gender}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                    <dt className="font-medium text-slate-500">Condition</dt>
                    <dd className="text-right font-semibold text-slate-800">{patientRecord.disease}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                    <dt className="font-medium text-slate-500">Assigned nurse</dt>
                    <dd className="text-right font-semibold text-slate-800">
                      {patientNurses.length
                        ? patientNurses.map((nurse) => nurse.name).join(", ")
                        : "Not assigned yet"}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="font-medium text-slate-500">Linked account</dt>
                    <dd className="text-right font-semibold text-slate-800">
                      {patientRecord.linkedUser?.email || user.email}
                    </dd>
                  </div>
                </dl>
              </article>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
              <article className="panel p-5">
                <h2 className="text-lg font-semibold text-slate-800">Assigned Nurses</h2>
                <div className="mt-4 space-y-3">
                  {patientNurses.length ? (
                    patientNurses.map((nurse) => (
                      <div
                        key={nurse._id}
                        className="rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700"
                      >
                        <p className="font-semibold">{nurse.name}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">No nurse has been assigned yet.</p>
                  )}
                </div>
              </article>

              <article className="panel p-5">
                <h2 className="text-lg font-semibold text-slate-800">Upcoming Appointments</h2>
                <div className="mt-4 space-y-3">
                  {patientAppointments.length ? (
                    patientAppointments.slice(0, 3).map((appointment) => (
                      <div
                        key={appointment._id}
                        className="rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700"
                      >
                        <p className="font-semibold">
                          {appointment.doctor?.name || appointment.doctor?.user?.name || "Doctor"}
                        </p>
                        <p className="mt-1 text-slate-500">
                          {new Date(appointment.appointmentAt).toLocaleString("en-IN")}
                        </p>
                        <p className="mt-1 text-slate-500">{appointment.reason}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">No appointments booked yet.</p>
                  )}
                </div>
              </article>
            </section>
          </>
        ) : (
          <section className="panel p-5">
            <h2 className="text-lg font-semibold text-slate-800">No linked patient record</h2>
            <p className="mt-2 text-sm text-slate-500">
              Ask the hospital team to link your patient account so your doctor, room number, and reports can appear here.
            </p>
          </section>
        )}
      </div>
    );
  }

  if (user.role === "nurse") {
    return (
      <div className="space-y-6">
        <section className="panel p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Nurse Operations Dashboard</h1>
              <p className="text-sm text-slate-500">
                Track your current availability, assigned patients, and live resource status.
              </p>
              {lastRefreshed && (
                <p className="mt-1 text-xs text-slate-400">
                  Last refreshed: {lastRefreshed.toLocaleTimeString("en-IN")}
                </p>
              )}
            </div>
          </div>
        </section>

        {error && <AlertBanner level="danger" message={error} />}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard title="Available Beds" value={resources?.availableBeds ?? 0} accent="bg-emerald-500" />
          <KpiCard title="Available ICU" value={resources?.availableICU ?? 0} />
          <KpiCard title="Assigned Patients" value={nurseProfile?.assignedPatients?.length ?? 0} accent="bg-amber-500" />
          <KpiCard
            title="My Availability"
            value={nurseProfile?.availabilityStatus || "Not Linked"}
            accent="bg-fuchsia-500"
          />
        </section>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <article className="panel p-5">
            <h2 className="text-lg font-semibold text-slate-800">Assigned Patients</h2>
            <div className="mt-4 space-y-3">
              {nurseProfile?.assignedPatients?.length ? (
                nurseProfile.assignedPatients.map((patient) => (
                  <div
                    key={patient._id}
                    className="rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700"
                  >
                    <p className="font-semibold">{patient.name}</p>
                    <p className="mt-1 text-slate-500">
                      Room: {patient.roomNumber || "Not assigned"} | Status: {patient.status}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">
                  No nurse profile is linked yet, or no patients are currently assigned.
                </p>
              )}
            </div>
          </article>

          <article className="panel p-5">
            <h2 className="text-lg font-semibold text-slate-800">Profile Snapshot</h2>
            <dl className="mt-4 space-y-3 text-sm text-slate-600">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                <dt className="font-medium text-slate-500">Name</dt>
                <dd className="text-right font-semibold text-slate-800">
                  {nurseProfile?.name || user.name}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                <dt className="font-medium text-slate-500">Nurse ID</dt>
                <dd className="text-right font-semibold text-slate-800">
                  {nurseProfile?.nurseId || "Not linked"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                <dt className="font-medium text-slate-500">Availability</dt>
                <dd className="text-right font-semibold text-slate-800">
                  {nurseProfile?.availabilityStatus || "Not linked"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="font-medium text-slate-500">Login account</dt>
                <dd className="text-right font-semibold text-slate-800">{user.email}</dd>
              </div>
            </dl>
          </article>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <article className="panel p-5">
            <h2 className="mb-3 text-lg font-semibold text-slate-800">Patient Demand Trend</h2>
            {predictions.length ? (
              <Line data={lineData} options={{ responsive: true, plugins: { legend: { display: true } } }} />
            ) : (
              <p className="text-sm text-slate-500">No prediction data available yet.</p>
            )}
          </article>

          <article className="panel p-5">
            <h2 className="mb-3 text-lg font-semibold text-slate-800">Resource Utilization</h2>
            {resources ? (
              <Bar data={barData} options={{ responsive: true, plugins: { legend: { position: "bottom" } } }} />
            ) : (
              <p className="text-sm text-slate-500">Resource data unavailable.</p>
            )}
          </article>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="panel p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Resource Intelligence Dashboard</h1>
            <p className="text-sm text-slate-500">
              Real-time monitoring of beds, ICU, staff, and patient demand forecasts.
            </p>
            {lastRefreshed && (
              <p className="mt-1 text-xs text-slate-400">
                Last refreshed: {lastRefreshed.toLocaleTimeString("en-IN")}
              </p>
            )}
          </div>

          {(user.role === "admin" || user.role === "doctor") && (
            <button className="btn-primary" onClick={runPrediction} disabled={predicting}>
              {predicting ? "Running model..." : "Generate New Prediction"}
            </button>
          )}
        </div>
      </section>

      {error && <AlertBanner level="danger" message={error} />}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard title="Total Beds" value={resources?.totalBeds ?? 0} />
        <KpiCard
          title="Available Beds"
          value={resources?.availableBeds ?? 0}
          accent="bg-emerald-500"
        />
        <KpiCard title="ICU Capacity" value={`${resources?.availableICU ?? 0}/${resources?.icuBeds ?? 0}`} />
        <KpiCard title="Staff Count" value={resources?.staffCount ?? 0} accent="bg-amber-500" />
        <KpiCard title="Active Patients" value={patientCount} accent="bg-fuchsia-500" />
      </section>

      {alerts.length > 0 && (
        <section className="space-y-2">
          {alerts.map((alert, index) => (
            <AlertBanner key={`${alert.message}-${index}`} level={alert.level} message={alert.message} />
          ))}
        </section>
      )}

      <section className="grid gap-6 lg:grid-cols-2">
        <article className="panel p-5">
          <h2 className="mb-3 text-lg font-semibold text-slate-800">Patient Demand Trend</h2>
          {predictions.length ? (
            <Line data={lineData} options={{ responsive: true, plugins: { legend: { display: true } } }} />
          ) : (
            <p className="text-sm text-slate-500">No prediction data available yet.</p>
          )}
        </article>

        <article className="panel p-5">
          <h2 className="mb-3 text-lg font-semibold text-slate-800">Resource Utilization</h2>
          {resources ? (
            <Bar data={barData} options={{ responsive: true, plugins: { legend: { position: "bottom" } } }} />
          ) : (
            <p className="text-sm text-slate-500">Resource data unavailable.</p>
          )}
        </article>
      </section>

      {(user.role === "admin" || user.role === "doctor") && emergency.length > 0 && (
        <section className="panel p-5">
          <h2 className="mb-3 text-lg font-semibold text-slate-800">Recent Emergencies</h2>
          <div className="space-y-2">
            {emergency.slice(0, 5).map((event) => (
              <div
                key={event._id}
                className="flex flex-wrap items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <div>
                  <span
                    className={`mr-2 rounded px-2 py-0.5 text-xs font-semibold ${
                      event.level === "High"
                        ? "bg-rose-100 text-rose-700"
                        : event.level === "Medium"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {event.level}
                  </span>
                  <span className="text-slate-700">{event.message}</span>
                </div>
                <span className="text-xs text-slate-500">
                  {new Date(event.timestamp).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default Dashboard;
