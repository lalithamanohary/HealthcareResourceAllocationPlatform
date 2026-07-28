import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const defaultBooking = {
  doctorId: "",
  appointmentAt: "",
  reason: ""
};

const defaultEdit = {
  appointmentAt: "",
  status: "Scheduled",
  notes: ""
};

const toInputDateTime = (value) => {
  const date = new Date(value);
  const pad = (part) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
};

const Appointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [booking, setBooking] = useState(defaultBooking);
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState(defaultEdit);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const canBook = user?.role === "patient";
  const canManage = user?.role === "admin" || user?.role === "doctor";

  const loadAppointments = async () => {
    setError("");
    try {
      const [{ data: appointmentData }, doctorResponse] = await Promise.all([
        api.get("/appointments"),
        canBook ? api.get("/doctors") : Promise.resolve({ data: [] })
      ]);
      setAppointments(appointmentData);
      setDoctors(doctorResponse.data || []);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load appointments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const handleBook = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("/appointments", booking);
      setBooking(defaultBooking);
      await loadAppointments();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Unable to book appointment.");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.put(`/appointments/${editId}`, editForm);
      setEditId(null);
      setEditForm(defaultEdit);
      await loadAppointments();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Unable to update appointment.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="panel p-5">
        <h1 className="text-xl font-bold text-slate-800">Appointments</h1>
        <p className="text-sm text-slate-500">
          Patients can book their own appointments. Doctors and admins can manage schedules and status updates.
        </p>
      </section>

      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      {canBook && (
        <section className="panel p-5">
          <h2 className="text-lg font-semibold text-slate-800">Book Appointment</h2>
          <form className="mt-4 grid gap-3 md:grid-cols-3" onSubmit={handleBook}>
            <select
              className="input"
              value={booking.doctorId}
              onChange={(e) => setBooking((prev) => ({ ...prev, doctorId: e.target.value }))}
              required
            >
              <option value="">Select doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.name} - {doctor.domain}
                </option>
              ))}
            </select>
            <input
              className="input"
              type="datetime-local"
              value={booking.appointmentAt}
              onChange={(e) => setBooking((prev) => ({ ...prev, appointmentAt: e.target.value }))}
              required
            />
            <input
              className="input"
              placeholder="Reason"
              value={booking.reason}
              onChange={(e) => setBooking((prev) => ({ ...prev, reason: e.target.value }))}
              required
            />
            <div className="md:col-span-3">
              <button className="btn-primary" disabled={saving}>
                {saving ? "Booking..." : "Book Appointment"}
              </button>
            </div>
          </form>
        </section>
      )}

      {canManage && editId && (
        <section className="panel p-5">
          <h2 className="text-lg font-semibold text-slate-800">Manage Appointment</h2>
          <form className="mt-4 grid gap-3 md:grid-cols-3" onSubmit={handleUpdate}>
            <input
              className="input"
              type="datetime-local"
              value={editForm.appointmentAt}
              onChange={(e) => setEditForm((prev) => ({ ...prev, appointmentAt: e.target.value }))}
            />
            <select
              className="input"
              value={editForm.status}
              onChange={(e) => setEditForm((prev) => ({ ...prev, status: e.target.value }))}
            >
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            <input
              className="input"
              placeholder="Notes"
              value={editForm.notes}
              onChange={(e) => setEditForm((prev) => ({ ...prev, notes: e.target.value }))}
            />
            <div className="md:col-span-3 flex gap-2">
              <button className="btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button
                className="btn-secondary"
                type="button"
                onClick={() => {
                  setEditId(null);
                  setEditForm(defaultEdit);
                }}
              >
                Cancel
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
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Doctor</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Notes</th>
                {canManage && <th className="px-4 py-3">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan={canManage ? 7 : 6}>
                    Loading appointments...
                  </td>
                </tr>
              ) : appointments.length === 0 ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan={canManage ? 7 : 6}>
                    No appointments found.
                  </td>
                </tr>
              ) : (
                appointments.map((appointment) => (
                  <tr key={appointment._id} className="border-t border-slate-100">
                    <td className="px-4 py-3">{appointment.patient?.name || appointment.patientUser?.name}</td>
                    <td className="px-4 py-3">{appointment.doctor?.name || appointment.doctor?.user?.name || "-"}</td>
                    <td className="px-4 py-3">{new Date(appointment.appointmentAt).toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3">{appointment.reason}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-1 text-xs font-semibold ${
                          appointment.status === "Completed"
                            ? "bg-emerald-100 text-emerald-700"
                            : appointment.status === "Cancelled"
                              ? "bg-rose-100 text-rose-700"
                              : "bg-sky-100 text-sky-700"
                        }`}
                      >
                        {appointment.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{appointment.notes || "-"}</td>
                    {canManage && (
                      <td className="px-4 py-3">
                        <button
                          className="btn-secondary"
                          onClick={() => {
                            setEditId(appointment._id);
                            setEditForm({
                              appointmentAt: toInputDateTime(appointment.appointmentAt),
                              status: appointment.status,
                              notes: appointment.notes || ""
                            });
                          }}
                        >
                          Manage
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

export default Appointments;
