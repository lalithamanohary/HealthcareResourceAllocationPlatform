import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const defaultForm = {
  bedId: "",
  bedType: "General"
};

const Beds = () => {
  const { user } = useAuth();
  const [beds, setBeds] = useState([]);
  const [summary, setSummary] = useState(null);
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const canCreate = user?.role === "admin";
  const canManage = user?.role === "admin" || user?.role === "doctor";

  const loadBeds = async () => {
    setError("");
    try {
      const [{ data: bedData }, patientResponse] = await Promise.all([
        api.get("/beds"),
        canManage ? api.get("/patients") : Promise.resolve({ data: [] })
      ]);

      setBeds(bedData.beds || []);
      setSummary(bedData.summary || null);
      setPatients(patientResponse.data || []);

      const nextDrafts = {};
      (bedData.beds || []).forEach((bed) => {
        nextDrafts[bed._id] = {
          status: bed.status,
          assignedPatientId: bed.assignedPatient?._id || ""
        };
      });
      setDrafts(nextDrafts);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load bed data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBeds();
  }, []);

  const handleCreate = async (event) => {
    event.preventDefault();
    setCreating(true);
    setError("");
    try {
      await api.post("/beds", form);
      setForm(defaultForm);
      await loadBeds();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Unable to create bed.");
    } finally {
      setCreating(false);
    }
  };

  const saveBed = async (bedId) => {
    setSavingId(bedId);
    setError("");
    try {
      const draft = drafts[bedId];
      await api.put(`/beds/${bedId}`, {
        status: draft.status,
        assignedPatientId: draft.assignedPatientId || null
      });
      await loadBeds();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Unable to update bed allocation.");
    } finally {
      setSavingId("");
    }
  };

  return (
    <div className="space-y-6">
      <section className="panel p-5">
        <h1 className="text-xl font-bold text-slate-800">Bed Availability</h1>
        <p className="text-sm text-slate-500">
          Review bed status across ICU, general, recovery, and emergency wards. Admin and doctors can manage allocation.
        </p>
      </section>

      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      {summary && (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <article className="panel p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Total Beds</p>
            <p className="mt-2 text-2xl font-bold text-slate-800">{summary.total}</p>
          </article>
          <article className="panel p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Available</p>
            <p className="mt-2 text-2xl font-bold text-emerald-600">{summary.available}</p>
          </article>
          <article className="panel p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Occupied</p>
            <p className="mt-2 text-2xl font-bold text-rose-600">{summary.occupied}</p>
          </article>
          <article className="panel p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">ICU Available</p>
            <p className="mt-2 text-2xl font-bold text-slate-800">{summary.byType?.ICU?.available || 0}</p>
          </article>
        </section>
      )}

      {canCreate && (
        <section className="panel p-5">
          <h2 className="text-lg font-semibold text-slate-800">Add Bed</h2>
          <form className="mt-4 grid gap-3 md:grid-cols-3" onSubmit={handleCreate}>
            <input
              className="input"
              placeholder="Bed ID"
              value={form.bedId}
              onChange={(e) => setForm((prev) => ({ ...prev, bedId: e.target.value }))}
              required
            />
            <select
              className="input"
              value={form.bedType}
              onChange={(e) => setForm((prev) => ({ ...prev, bedType: e.target.value }))}
            >
              <option value="General">General</option>
              <option value="ICU">ICU</option>
              <option value="Recovery">Recovery</option>
              <option value="Emergency">Emergency</option>
            </select>
            <div>
              <button className="btn-primary w-full" disabled={creating}>
                {creating ? "Creating..." : "Add Bed"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="px-4 py-3">Bed ID</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                {canManage && <th className="px-4 py-3">Assigned Patient</th>}
                {canManage && <th className="px-4 py-3">Manage Allocation</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan={canManage ? 5 : 3}>
                    Loading beds...
                  </td>
                </tr>
              ) : beds.length === 0 ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan={canManage ? 5 : 3}>
                    No beds found.
                  </td>
                </tr>
              ) : (
                beds.map((bed) => (
                  <tr key={bed._id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-medium text-slate-700">{bed.bedId}</td>
                    <td className="px-4 py-3">{bed.bedType}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-1 text-xs font-semibold ${
                          bed.status === "Available"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {bed.status}
                      </span>
                    </td>
                    {canManage && (
                      <td className="px-4 py-3 text-slate-600">{bed.assignedPatient?.name || "-"}</td>
                    )}
                    {canManage && (
                      <td className="px-4 py-3">
                        <div className="grid gap-2 md:grid-cols-[140px_minmax(180px,1fr)_100px]">
                          <select
                            className="input"
                            value={drafts[bed._id]?.status || bed.status}
                            onChange={(e) =>
                              setDrafts((prev) => ({
                                ...prev,
                                [bed._id]: {
                                  ...prev[bed._id],
                                  status: e.target.value
                                }
                              }))
                            }
                          >
                            <option value="Available">Available</option>
                            <option value="Occupied">Occupied</option>
                          </select>
                          <select
                            className="input"
                            value={drafts[bed._id]?.assignedPatientId || ""}
                            onChange={(e) =>
                              setDrafts((prev) => ({
                                ...prev,
                                [bed._id]: {
                                  ...prev[bed._id],
                                  assignedPatientId: e.target.value,
                                  status: e.target.value ? "Occupied" : "Available"
                                }
                              }))
                            }
                          >
                            <option value="">Unassigned</option>
                            {patients.map((patient) => (
                              <option key={patient._id} value={patient._id}>
                                {patient.name}
                              </option>
                            ))}
                          </select>
                          <button
                            className="btn-secondary"
                            onClick={() => saveBed(bed._id)}
                            disabled={savingId === bed._id}
                          >
                            {savingId === bed._id ? "Saving..." : "Save"}
                          </button>
                        </div>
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

export default Beds;
