import { useEffect, useState } from "react";
import api from "../services/api";

const formDefaults = {
  message: "",
  level: "",
  heart_rate: "",
  systolic_bp: "",
  oxygen_saturation: "",
  respiratory_rate: ""
};

const Emergency = () => {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(formDefaults);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadEvents = async () => {
    setError("");
    try {
      const { data } = await api.get("/emergency");
      setEvents(data);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to fetch emergency events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = { message: form.message };
      if (form.level) {
        payload.level = form.level;
      }

      const vitalsFields = ["heart_rate", "systolic_bp", "oxygen_saturation", "respiratory_rate"];
      const hasVitals = vitalsFields.some((field) => form[field] !== "");

      if (hasVitals) {
        payload.vitals = {
          heart_rate: Number(form.heart_rate || 0),
          systolic_bp: Number(form.systolic_bp || 0),
          oxygen_saturation: Number(form.oxygen_saturation || 0),
          respiratory_rate: Number(form.respiratory_rate || 0)
        };
      }

      await api.post("/emergency", payload);
      setForm(formDefaults);
      await loadEvents();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to submit emergency event.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="panel p-5">
        <h1 className="text-xl font-bold text-slate-800">Emergency Management</h1>
        <p className="text-sm text-slate-500">
          Log emergency incidents manually or let ML classify priority from vital signs.
        </p>

        <form className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" onSubmit={handleSubmit}>
          <input
            className="input sm:col-span-2 lg:col-span-2"
            placeholder="Emergency message"
            value={form.message}
            onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
            required
          />

          <select
            className="input"
            value={form.level}
            onChange={(e) => setForm((prev) => ({ ...prev, level: e.target.value }))}
          >
            <option value="">Auto classify (ML)</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>

          <input
            className="input"
            type="number"
            placeholder="Heart rate"
            value={form.heart_rate}
            onChange={(e) => setForm((prev) => ({ ...prev, heart_rate: e.target.value }))}
          />
          <input
            className="input"
            type="number"
            placeholder="Systolic BP"
            value={form.systolic_bp}
            onChange={(e) => setForm((prev) => ({ ...prev, systolic_bp: e.target.value }))}
          />
          <input
            className="input"
            type="number"
            placeholder="Oxygen saturation"
            value={form.oxygen_saturation}
            onChange={(e) => setForm((prev) => ({ ...prev, oxygen_saturation: e.target.value }))}
          />
          <input
            className="input"
            type="number"
            placeholder="Respiratory rate"
            value={form.respiratory_rate}
            onChange={(e) => setForm((prev) => ({ ...prev, respiratory_rate: e.target.value }))}
          />

          <div className="sm:col-span-2 lg:col-span-3">
            <button className="btn-primary" disabled={saving}>
              {saving ? "Saving emergency..." : "Submit Emergency"}
            </button>
          </div>
        </form>
      </section>

      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <section className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="px-4 py-3">Level</th>
                <th className="px-4 py-3">Message</th>
                <th className="px-4 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan={3}>
                    Loading emergencies...
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan={3}>
                    No emergency events logged.
                  </td>
                </tr>
              ) : (
                events.map((item) => (
                  <tr key={item._id} className="border-t border-slate-100">
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-1 text-xs font-semibold ${
                          item.level === "High"
                            ? "bg-rose-100 text-rose-700"
                            : item.level === "Medium"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {item.level}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{item.message}</td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(item.timestamp).toLocaleString("en-IN")}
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

export default Emergency;

