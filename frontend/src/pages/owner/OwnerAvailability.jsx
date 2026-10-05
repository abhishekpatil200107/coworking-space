import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CalendarClock, CheckCircle2, LoaderCircle, Plus, Trash2 } from "lucide-react";
import api from "../../services/api";

const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const labels = { MON: "Monday", TUE: "Tuesday", WED: "Wednesday", THU: "Thursday", FRI: "Friday", SAT: "Saturday", SUN: "Sunday" };
const defaultWeekly = days.map((day) => ({ day, isOpen: true, openTime: "09:00", closeTime: "18:00" }));
const normalizeWeekly = (weekly) => days.map((day, index) => {
  const saved = weekly.find((item) => item.day === day) || {};
  return {
    day,
    isOpen: saved.isOpen !== false,
    openTime: saved.openTime || saved.openingTime || defaultWeekly[index].openTime,
    closeTime: saved.closeTime || saved.closingTime || defaultWeekly[index].closeTime,
  };
});

function OwnerAvailability() {
  const [workspaces, setWorkspaces] = useState([]);
  const [workspaceId, setWorkspaceId] = useState("");
  const [weekly, setWeekly] = useState(defaultWeekly);
  const [blockedDates, setBlockedDates] = useState([]);
  const [newBlockedDate, setNewBlockedDate] = useState({ date: "", reason: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadWorkspaces = async () => {
    try {
      if (!localStorage.getItem("accessToken")) {
        setError("Your session has expired. Please log in again as a space owner.");
        setLoading(false);
        return;
      }
      const response = await api.get("/workspaces/owner/my-spaces");
      const list = response.data?.workspaces || [];
      setWorkspaces(list);
      if (list[0]) setWorkspaceId(list[0]._id);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load workspaces.");
    } finally {
      setLoading(false);
    }
  };

  const loadSchedule = async (id) => {
    if (!id) return;
    try {
      setError("");
      const response = await api.get(`/availability/${id}/manage`);
      setWeekly(normalizeWeekly(response.data?.schedule?.weekly || []));
      setBlockedDates((response.data?.schedule?.blockedDates || []).map((item) => ({ ...item, date: item.date.slice(0, 10) })));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load availability.");
    }
  };

  useEffect(() => {
    // Load the owner's workspaces for schedule management.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadWorkspaces();
  }, []);

  useEffect(() => {
    // Load the selected workspace schedule.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadSchedule(workspaceId);
  }, [workspaceId]);

  const updateDay = (index, field, value) => setWeekly((current) => current.map((day, dayIndex) => dayIndex === index ? { ...day, [field]: value } : day));

  const addBlockedDate = () => {
    if (!newBlockedDate.date) return;
    setBlockedDates((current) => [...current, newBlockedDate]);
    setNewBlockedDate({ date: "", reason: "" });
  };

  const saveSchedule = async (event) => {
    event.preventDefault();
    try {
      setSaving(true); setMessage(""); setError("");
      const response = await api.put(`/availability/${workspaceId}`, { weekly, blockedDates });
      setWeekly(normalizeWeekly(response.data.schedule.weekly || []));
      setBlockedDates(response.data.schedule.blockedDates.map((item) => ({ ...item, date: item.date.slice(0, 10) })));
      setMessage(response.data?.message || "Availability updated successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save availability.");
    } finally { setSaving(false); }
  };

  return <div className="min-h-screen bg-slate-50"><section className="border-b border-slate-200 bg-white"><div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8"><Link to="/owner" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"><ArrowLeft size={17} /> Back to Owner Dashboard</Link><div className="mt-5 flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600"><CalendarClock size={24} /></div><div><h1 className="text-3xl font-bold tracking-tight text-slate-900">Availability</h1><p className="mt-1 text-sm text-slate-500">Set opening hours and dates when your space is unavailable.</p></div></div></div></section>
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">{loading ? <div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-slate-200 bg-white"><LoaderCircle className="animate-spin text-blue-600" size={34} /></div> : <form onSubmit={saveSchedule} className="space-y-6"><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><label htmlFor="workspace" className="text-sm font-semibold text-slate-700">Workspace</label><select id="workspace" value={workspaceId} onChange={(event) => setWorkspaceId(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500">{workspaces.map((workspace) => <option key={workspace._id} value={workspace._id}>{workspace.name}</option>)}</select></div>
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">{error}</p>}{message && <p role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700"><CheckCircle2 size={17} /> {message}</p>}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-bold text-slate-900">Weekly schedule</h2><p className="mt-1 text-sm text-slate-500">Users will see these hours when evaluating your workspace.</p><div className="mt-5 space-y-3">{weekly.map((day, index) => <div key={day.day} className="grid items-center gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-[130px_90px_1fr_1fr]"><span className="text-sm font-semibold text-slate-700">{labels[day.day]}</span><label className="flex items-center gap-2 text-xs text-slate-500"><input type="checkbox" checked={day.isOpen} onChange={(event) => updateDay(index, "isOpen", event.target.checked)} /> Open</label><input type="time" disabled={!day.isOpen} value={day.openTime} onChange={(event) => updateDay(index, "openTime", event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-50" /><input type="time" disabled={!day.isOpen} value={day.closeTime} onChange={(event) => updateDay(index, "closeTime", event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm disabled:opacity-50" /></div>)}</div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-bold text-slate-900">Blocked dates</h2><p className="mt-1 text-sm text-slate-500">Add holidays, maintenance dates, or private events.</p><div className="mt-4 grid gap-3 sm:grid-cols-[180px_1fr_auto]"><input type="date" value={newBlockedDate.date} onChange={(event) => setNewBlockedDate((current) => ({ ...current, date: event.target.value }))} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" /><input value={newBlockedDate.reason} onChange={(event) => setNewBlockedDate((current) => ({ ...current, reason: event.target.value }))} placeholder="Reason (optional)" className="rounded-lg border border-slate-200 px-3 py-2 text-sm" /><button type="button" onClick={addBlockedDate} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Plus size={16} /> Add</button></div><div className="mt-4 space-y-2">{blockedDates.map((item, index) => <div key={`${item.date}-${index}`} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm"><span><strong>{item.date}</strong>{item.reason && ` — ${item.reason}`}</span><button type="button" onClick={() => setBlockedDates((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="text-red-600 hover:text-red-700" aria-label={`Remove blocked date ${item.date}`}><Trash2 size={16} /></button></div>)}</div></section>
      <button type="submit" disabled={saving || !workspaceId} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{saving && <LoaderCircle size={17} className="animate-spin" />} {saving ? "Saving..." : "Save Availability"}</button></form>}</main></div>;
}

export default OwnerAvailability;
