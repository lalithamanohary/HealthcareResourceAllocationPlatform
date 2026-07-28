import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const defaultForm = {
  doctorId: "",
  name: "",
  domain: "",
  userEmail: "",
  availabilityStatus: "Available",
  availabilitySlots: ""
};

const Doctors = () => {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [availabilityForm, setAvailabilityForm] = useState({
    availabilityStatus: "Available",
    availabilitySlots: ""
  });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const canManage = user?.role === "admin";
  const canUpdateOwn = user?.role === "doctor";

  const slotsToString = (slots) => (Array.isArray(slots) ? slots.join(", ") : "");

  const stringToSlots = (value) =>
    String(value || "")
      .split(",")
      .map((slot) => slot.trim())
      .filter(Boolean);

  const loadDoctors = async () => {
    setError("");
    try {
      const { data } = await api.get("/doctors");
      setDoctors(data);

      if (user.role === "doctor") {
        const mine = data.find((item) => item.user?._id === user._id);
        if (mine) {
          setAvailabilityForm({
            availabilityStatus: mine.availabilityStatus,
            availabilitySlots: slotsToString(mine.availabilitySlots)
          });
        }
      }
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load doctors.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      ...form,
      availabilitySlots: stringToSlots(form.availabilitySlots)
    };

    try {
      if (editId) {
        await api.put(`/doctors/${editId}`, payload);
      } else {
        await api.post("/doctors", payload);
      }
      setForm(defaultForm);
      setEditId(null);
      await loadDoctors();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Unable to save doctor details.");
    } finally {
      setSaving(false);
    }
  };

  const handleOwnAvailability = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.put("/doctors/me/availability", {
        availabilityStatus: availabilityForm.availabilityStatus,
        availabilitySlots: stringToSlots(availabilityForm.availabilitySlots)
      });
      await loadDoctors();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Unable to update availability.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (doctor) => {
    setEditId(doctor._id);
    setForm({
      doctorId: doctor.doctorId,
      name: doctor.name,
      domain: doctor.domain,
      userEmail: doctor.user?.email || "",
      availabilityStatus: doctor.availabilityStatus,
      availabilitySlots: slotsToString(doctor.availabilitySlots)
    });
  };

  return (
    <div className="space-y-6">
      <section className="panel p-5">
        <h1 className="text-xl font-bold text-slate-800">Doctor Directory</h1>
        <p className="text-sm text-slate-500">
          View doctor names, specializations, and availability. Admin can manage profiles, doctors can update their own slots.
        </p>
      </section>

      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      {canManage && (
        <section className="panel p-5">
          <h2 className="text-lg font-semibold text-slate-800">
            {editId ? "Edit Doctor Profile" : "Add Doctor Profile"}
          </h2>
          <form className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3" onSubmit={handleSubmit}>
            <input
              className="input"
              placeholder="Doctor ID"
              value={form.doctorId}
              onChange={(e) => setForm((prev) => ({ ...prev, doctorId: e.target.value }))}
              required
              disabled={Boolean(editId)}
            />
            <input
              className="input"
              placeholder="Doctor name"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              required
            />
            <input
              className="input"
              placeholder="Specialization"
              value={form.domain}
              onChange={(e) => setForm((prev) => ({ ...prev, domain: e.target.value }))}
              required
            />
            <input
              className="input"
              type="email"
              placeholder="Doctor login email"
              value={form.userEmail}
              onChange={(e) => setForm((prev) => ({ ...prev, userEmail: e.target.value }))}
              required
              disabled={Boolean(editId)}
            />
            <select
              className="input"
              value={form.availabilityStatus}
              onChange={(e) => setForm((prev) => ({ ...prev, availabilityStatus: e.target.value }))}
            >
              <option value="Available">Available</option>
              <option value="Not Available">Not Available</option>
            </select>
            <input
              className="input xl:col-span-2"
              placeholder="Time slots (comma separated)"
              value={form.availabilitySlots}
              onChange={(e) => setForm((prev) => ({ ...prev, availabilitySlots: e.target.value }))}
            />

            <div className="flex gap-2 xl:col-span-3">
              <button className="btn-primary" disabled={saving}>
                {saving ? "Saving..." : editId ? "Update Doctor" : "Add Doctor"}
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
            <input
              className="input"
              placeholder="Time slots (comma separated)"
              value={availabilityForm.availabilitySlots}
              onChange={(e) =>
                setAvailabilityForm((prev) => ({ ...prev, availabilitySlots: e.target.value }))
              }
            />
            <div className="md:col-span-2">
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
                <th className="px-4 py-3">Doctor ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Domain</th>
                <th className="px-4 py-3">Availability</th>
                <th className="px-4 py-3">Time Slots</th>
                {canManage && <th className="px-4 py-3">Login</th>}
                {canManage && <th className="px-4 py-3">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan={canManage ? 7 : 5}>
                    Loading doctors...
                  </td>
                </tr>
              ) : doctors.length === 0 ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan={canManage ? 7 : 5}>
                    No doctors found.
                  </td>
                </tr>
              ) : (
                doctors.map((doctor) => (
                  <tr key={doctor._id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-medium text-slate-700">{doctor.doctorId}</td>
                    <td className="px-4 py-3">{doctor.name}</td>
                    <td className="px-4 py-3">{doctor.domain}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-1 text-xs font-semibold ${
                          doctor.availabilityStatus === "Available"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {doctor.availabilityStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {doctor.availabilitySlots?.length ? doctor.availabilitySlots.join(", ") : "-"}
                    </td>
                    {canManage && <td className="px-4 py-3 text-slate-600">{doctor.user?.email || "-"}</td>}
                    {canManage && (
                      <td className="px-4 py-3">
                        <button className="btn-secondary" onClick={() => handleEdit(doctor)}>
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

export default Doctors;
