import { useEffect, useState } from "react";
import api from "../services/api";

const defaultForm = {
  name: "",
  age: "",
  gender: "Male",
  disease: "",
  status: "Admitted",
  roomNumber: "",
  linkedUserEmail: "",
  reportSummary: ""
};

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadPatients = async () => {
    setError("");
    try {
      const { data } = await api.get("/patients");
      setPatients(data);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to fetch patients.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = { ...form, age: Number(form.age) };

    try {
      if (editId) {
        await api.put(`/patients/${editId}`, payload);
      } else {
        await api.post("/patients", payload);
      }

      setForm(defaultForm);
      setEditId(null);
      await loadPatients();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Unable to save patient record.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (patient) => {
    setEditId(patient._id);
    setForm({
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      disease: patient.disease,
      status: patient.status,
      roomNumber: patient.roomNumber || "",
      linkedUserEmail: patient.linkedUser?.email || "",
      reportSummary: patient.reportSummary || ""
    });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Delete this patient record?");
    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/patients/${id}`);
      await loadPatients();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Unable to delete patient.");
    }
  };

  return (
    <div className="space-y-6">
      <section className="panel p-5">
        <h1 className="text-xl font-bold text-slate-800">Patient Registration</h1>
        <p className="text-sm text-slate-500">
          Add, update, and monitor patient records for resource planning.
        </p>

        <form className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5" onSubmit={handleSubmit}>
          <input
            className="input"
            placeholder="Patient name"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            required
          />
          <input
            className="input"
            type="number"
            min="0"
            placeholder="Age"
            value={form.age}
            onChange={(e) => setForm((prev) => ({ ...prev, age: e.target.value }))}
            required
          />
          <select
            className="input"
            value={form.gender}
            onChange={(e) => setForm((prev) => ({ ...prev, gender: e.target.value }))}
          >
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
          <input
            className="input"
            placeholder="Disease"
            value={form.disease}
            onChange={(e) => setForm((prev) => ({ ...prev, disease: e.target.value }))}
            required
          />
          <select
            className="input"
            value={form.status}
            onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
          >
            <option value="Admitted">Admitted</option>
            <option value="Critical">Critical</option>
            <option value="Discharged">Discharged</option>
          </select>
          <input
            className="input"
            placeholder="Room number"
            value={form.roomNumber}
            onChange={(e) => setForm((prev) => ({ ...prev, roomNumber: e.target.value }))}
          />
          <input
            className="input sm:col-span-2"
            type="email"
            placeholder="Patient login email (optional)"
            value={form.linkedUserEmail}
            onChange={(e) => setForm((prev) => ({ ...prev, linkedUserEmail: e.target.value }))}
          />
          <textarea
            className="input min-h-28 sm:col-span-2 lg:col-span-5"
            placeholder="Latest report summary"
            value={form.reportSummary}
            onChange={(e) => setForm((prev) => ({ ...prev, reportSummary: e.target.value }))}
          />

          <div className="flex gap-2 sm:col-span-2 lg:col-span-5">
            <button className="btn-primary" disabled={saving}>
              {saving ? "Saving..." : editId ? "Update Patient" : "Add Patient"}
            </button>
            {editId && (
              <button
                className="btn-secondary"
                type="button"
                onClick={() => {
                  setEditId(null);
                  setForm(defaultForm);
                }}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <section className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Age</th>
                <th className="px-4 py-3">Gender</th>
                <th className="px-4 py-3">Disease</th>
                <th className="px-4 py-3">Room</th>
                <th className="px-4 py-3">Doctor</th>
                <th className="px-4 py-3">Linked Login</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Admission</th>
                <th className="px-4 py-3">Report</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan={11}>
                    Loading patient records...
                  </td>
                </tr>
              ) : patients.length === 0 ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan={11}>
                    No patients found.
                  </td>
                </tr>
              ) : (
                patients.map((patient) => (
                  <tr key={patient._id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-medium text-slate-700">{patient.name}</td>
                    <td className="px-4 py-3">{patient.age}</td>
                    <td className="px-4 py-3">{patient.gender}</td>
                    <td className="px-4 py-3">{patient.disease}</td>
                    <td className="px-4 py-3">{patient.roomNumber || "-"}</td>
                    <td className="px-4 py-3">{patient.doctorAssigned?.name || "-"}</td>
                    <td className="px-4 py-3">{patient.linkedUser?.email || "-"}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-1 text-xs font-semibold ${
                          patient.status === "Critical"
                            ? "bg-rose-100 text-rose-700"
                            : patient.status === "Discharged"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-sky-100 text-sky-700"
                        }`}
                      >
                        {patient.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">{new Date(patient.admissionDate).toLocaleDateString("en-IN")}</td>
                    <td className="max-w-xs px-4 py-3 text-slate-600">
                      <p className="max-w-xs whitespace-normal break-words">{patient.reportSummary || "-"}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button className="btn-secondary" onClick={() => handleEdit(patient)}>
                          Edit
                        </button>
                        <button
                          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
                          onClick={() => handleDelete(patient._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default Patients;
