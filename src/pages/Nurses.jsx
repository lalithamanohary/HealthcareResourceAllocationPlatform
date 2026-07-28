import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const defaultForm = {
  nurseId: "",
  name: "",
  userEmail: "",
  availabilityStatus: "Available"
};

const Nurses = () => {
  const { user } = useAuth();
  const [nurses, setNurses] = useState([]);
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [editId, setEditId] = useState(null);
  const [assignmentDrafts, setAssignmentDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const canManage = user?.role === "admin";
  const canAssign = user?.role === "admin" || user?.role === "doctor";
  const canViewAvailability = user?.role === "admin" || user?.role === "doctor" || user?.role === "nurse";
  const canUpdateOwn = user?.role === "nurse";
  const [availabilityForm, setAvailabilityForm] = useState({
    availabilityStatus: "Available"
  });

  const loadNurses = async () => {
    setError("");
    try {
      const [{ data: nurseData }, patientResponse] = await Promise.all([
        api.get("/nurses"),
        canAssign ? api.get("/patients") : Promise.resolve({ data: [] })
      ]);
      setNurses(nurseData);
      setPatients(patientResponse.data || []);

      const nextDrafts = {};
      (nurseData || []).forEach((nurse) => {
        nextDrafts[nurse._id] = (nurse.assignedPatients || []).map((patient) => patient._id);
      });
      setAssignmentDrafts(nextDrafts);

      if (user.role === "nurse") {
        const mine = nurseData.find((item) => item.user?._id === user._id || item.name === user.name);
        if (mine) {
          setAvailabilityForm({
            availabilityStatus: mine.availabilityStatus
          });
        }
      }
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load nurses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNurses();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editId) {
        await api.put(`/nurses/${editId}`, form);
      } else {
        await api.post("/nurses", form);
      }
      setForm(defaultForm);
      setEditId(null);
      await loadNurses();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Unable to save nurse details.");
    } finally {
      setSaving(false);
    }
  };

  const saveAssignments = async (nurseId) => {
    setSaving(true);
    setError("");
    try {
      await api.put(`/nurses/${nurseId}/assign`, {
        patientIds: assignmentDrafts[nurseId] || []
      });
      await loadNurses();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Unable to update nurse assignments.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (nurse) => {
    setEditId(nurse._id);
    setForm({
      nurseId: nurse.nurseId,
      name: nurse.name,
      userEmail: nurse.user?.email || "",
      availabilityStatus: nurse.availabilityStatus
    });
  };

  const handleOwnAvailability = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.put("/nurses/me/availability", {
        availabilityStatus: availabilityForm.availabilityStatus
      });
      await loadNurses();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Unable to update availability.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="panel p-5">
        <h1 className="text-xl font-bold text-slate-800">Nurse Coverage</h1>
        <p className="text-sm text-slate-500">
          Admin can manage nurse profiles, doctors and admins can assign nurses to patients, and patients see only their assigned nurse coverage.
        </p>
      </section>

      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      {canManage && (
        <section className="panel p-5">
          <h2 className="text-lg font-semibold text-slate-800">
            {editId ? "Edit Nurse" : "Add Nurse"}
          </h2>
          <form className="mt-4 grid gap-3 md:grid-cols-3" onSubmit={handleSubmit}>
            <input
              className="input"
              placeholder="Nurse ID"
              value={form.nurseId}
              onChange={(e) => setForm((prev) => ({ ...prev, nurseId: e.target.value }))}
              required
              disabled={Boolean(editId)}
            />
            <input
              className="input"
              placeholder="Nurse name"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              required
            />
            <input
              className="input"
              type="email"
              placeholder="Nurse login email"
              value={form.userEmail}
              onChange={(e) => setForm((prev) => ({ ...prev, userEmail: e.target.value }))}
            />
            <select
              className="input"
              value={form.availabilityStatus}
              onChange={(e) => setForm((prev) => ({ ...prev, availabilityStatus: e.target.value }))}
            >
              <option value="Available">Available</option>
              <option value="Not Available">Not Available</option>
            </select>
            <div className="md:col-span-3 flex gap-2">
              <button className="btn-primary" disabled={saving}>
                {saving ? "Saving..." : editId ? "Update Nurse" : "Add Nurse"}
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

      {canUpdateOwn && (
        <section className="panel p-5">
          <h2 className="text-lg font-semibold text-slate-800">Update My Availability</h2>
          <form className="mt-4 grid gap-3 md:grid-cols-2" onSubmit={handleOwnAvailability}>
            <select
              className="input"
              value={availabilityForm.availabilityStatus}
              onChange={(e) =>
                setAvailabilityForm((prev) => ({ ...prev, availabilityStatus: e.target.value }))
              }
            >
              <option value="Available">Available</option>
              <option value="Not Available">Not Available</option>
            </select>
            <div>
              <button className="btn-primary" disabled={saving}>
                {saving ? "Updating..." : "Save Availability"}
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
                <th className="px-4 py-3">Nurse ID</th>
                <th className="px-4 py-3">Name</th>
                {canViewAvailability && <th className="px-4 py-3">Availability</th>}
                <th className="px-4 py-3">Assigned Patients</th>
                {canAssign && <th className="px-4 py-3">Assignments</th>}
                {canManage && <th className="px-4 py-3">Login</th>}
                {canManage && <th className="px-4 py-3">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan={canManage ? 7 : canAssign ? 5 : canViewAvailability ? 4 : 3}>
                    Loading nurses...
                  </td>
                </tr>
              ) : nurses.length === 0 ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan={canManage ? 7 : canAssign ? 5 : canViewAvailability ? 4 : 3}>
                    No nurses found.
                  </td>
                </tr>
              ) : (
                nurses.map((nurse) => (
                  <tr key={nurse._id} className="border-t border-slate-100 align-top">
                    <td className="px-4 py-3 font-medium text-slate-700">{nurse.nurseId}</td>
                    <td className="px-4 py-3">{nurse.name}</td>
                    {canViewAvailability && (
                      <td className="px-4 py-3">
                        <span
                          className={`rounded px-2 py-1 text-xs font-semibold ${
                            nurse.availabilityStatus === "Available"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {nurse.availabilityStatus}
                        </span>
                      </td>
                    )}
                    <td className="px-4 py-3 text-slate-600">
                      {nurse.assignedPatients?.length
                        ? nurse.assignedPatients.map((patient) => patient.name).join(", ")
                        : "No patients assigned"}
                    </td>
                    {canAssign && (
                      <td className="px-4 py-3">
                        <div className="grid gap-2 md:grid-cols-[minmax(220px,1fr)_100px]">
                          <select
                            multiple
                            className="input min-h-28"
                            value={assignmentDrafts[nurse._id] || []}
                            onChange={(e) =>
                              setAssignmentDrafts((prev) => ({
                                ...prev,
                                [nurse._id]: Array.from(e.target.selectedOptions).map((option) => option.value)
                              }))
                            }
                          >
                            {patients.map((patient) => (
                              <option key={patient._id} value={patient._id}>
                                {patient.name}
                              </option>
                            ))}
                          </select>
                          <button
                            className="btn-secondary"
                            onClick={() => saveAssignments(nurse._id)}
                            disabled={saving}
                          >
                            Save
                          </button>
                        </div>
                      </td>
                    )}
                    {canManage && <td className="px-4 py-3 text-slate-600">{nurse.user?.email || "-"}</td>}
                    {canManage && (
                      <td className="px-4 py-3">
                        <button className="btn-secondary" onClick={() => handleEdit(nurse)}>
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

export default Nurses;
