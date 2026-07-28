import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const defaultForm = {
  patientId: "",
  doctorId: "",
  title: "",
  diagnosis: "",
  prescription: "",
  notes: "",
  recordedAt: ""
};

const toInputDateTime = (value) => {
  const date = new Date(value);
  const pad = (part) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
};

const MedicalRecords = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const canManage = user?.role === "admin" || user?.role === "doctor";
  const isAdmin = user?.role === "admin";
  const canPrescribe = user?.role === "doctor";

  const loadData = async () => {
    setError("");
    try {
      const [recordResponse, patientResponse, doctorResponse] = await Promise.all([
        api.get("/records"),
        canManage ? api.get("/patients") : Promise.resolve({ data: [] }),
        canManage ? api.get("/doctors") : Promise.resolve({ data: [] })
      ]);
      setRecords(recordResponse.data || []);
      setPatients(patientResponse.data || []);
      setDoctors(doctorResponse.data || []);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load medical records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      ...form,
      prescription: canPrescribe ? form.prescription : undefined,
      doctorId: isAdmin ? form.doctorId : undefined
    };

    try {
      if (editId) {
        await api.put(`/records/${editId}`, payload);
      } else {
        await api.post("/records", payload);
      }
      setForm(defaultForm);
      setEditId(null);
      await loadData();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Unable to save medical record.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (record) => {
    setEditId(record._id);
    setForm({
      patientId: record.patient?._id || "",
      doctorId: record.doctor?._id || "",
      title: record.title,
      diagnosis: record.diagnosis,
      prescription: record.prescription || "",
      notes: record.notes || "",
      recordedAt: toInputDateTime(record.recordedAt)
    });
  };

  return (
    <div className="space-y-6">
      <section className="panel p-5">
        <h1 className="text-xl font-bold text-slate-800">Medical Records</h1>
        <p className="text-sm text-slate-500">
          Doctors and admins can create and update medical records. Patients see only their own records.
        </p>
      </section>

      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      {canManage && (
        <section className="panel p-5">
          <h2 className="text-lg font-semibold text-slate-800">
            {editId ? "Update Medical Record" : "Create Medical Record"}
          </h2>
          <form className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3" onSubmit={handleSubmit}>
            <select
              className="input"
              value={form.patientId}
              onChange={(e) => setForm((prev) => ({ ...prev, patientId: e.target.value }))}
              required
            >
              <option value="">Select patient</option>
              {patients.map((patient) => (
                <option key={patient._id} value={patient._id}>
                  {patient.name}
                </option>
              ))}
            </select>
            {isAdmin && (
              <select
                className="input"
                value={form.doctorId}
                onChange={(e) => setForm((prev) => ({ ...prev, doctorId: e.target.value }))}
                required
              >
                <option value="">Select doctor</option>
                {doctors.map((doctor) => (
                  <option key={doctor._id} value={doctor._id}>
                    {doctor.name} - {doctor.domain}
                  </option>
                ))}
              </select>
            )}
            <input
              className="input"
              placeholder="Record title"
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              required
            />
            <input
              className="input"
              placeholder="Diagnosis"
              value={form.diagnosis}
              onChange={(e) => setForm((prev) => ({ ...prev, diagnosis: e.target.value }))}
              required
            />
            {canPrescribe && (
              <input
                className="input"
                placeholder="Prescription"
                value={form.prescription}
                onChange={(e) => setForm((prev) => ({ ...prev, prescription: e.target.value }))}
              />
            )}
            <input
              className="input"
              type="datetime-local"
              value={form.recordedAt}
              onChange={(e) => setForm((prev) => ({ ...prev, recordedAt: e.target.value }))}
            />
            <textarea
              className="input min-h-28 md:col-span-2 xl:col-span-3"
              placeholder="Clinical notes"
              value={form.notes}
              onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
            />
            <div className="md:col-span-2 xl:col-span-3 flex gap-2">
              <button className="btn-primary" disabled={saving}>
                {saving ? "Saving..." : editId ? "Update Record" : "Create Record"}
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
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      <section className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Diagnosis</th>
                <th className="px-4 py-3">Prescription</th>
                <th className="px-4 py-3">Doctor</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Notes</th>
                {canManage && <th className="px-4 py-3">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan={canManage ? 8 : 7}>
                    Loading records...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan={canManage ? 8 : 7}>
                    No records found.
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr key={record._id} className="border-t border-slate-100 align-top">
                    <td className="px-4 py-3">{record.patient?.name || record.patientUser?.name}</td>
                    <td className="px-4 py-3 font-medium text-slate-700">{record.title}</td>
                    <td className="px-4 py-3">{record.diagnosis}</td>
                    <td className="px-4 py-3">{record.prescription || "-"}</td>
                    <td className="px-4 py-3">{record.doctor?.name || record.doctor?.user?.name || "-"}</td>
                    <td className="px-4 py-3">{new Date(record.recordedAt).toLocaleString("en-IN")}</td>
                    <td className="max-w-xs px-4 py-3 text-slate-600">
                      <p className="max-w-xs whitespace-normal break-words">{record.notes || "-"}</p>
                    </td>
                    {canManage && (
                      <td className="px-4 py-3">
                        <button className="btn-secondary" onClick={() => handleEdit(record)}>
                          Edit
                        </button>
                      </td>
                    )}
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

export default MedicalRecords;
