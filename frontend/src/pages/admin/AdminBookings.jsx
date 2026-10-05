import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CalendarDays, LoaderCircle } from "lucide-react";
import api from "../../services/api";

const statuses = ["PENDING", "CONFIRMED", "COMPLETED", "REJECTED", "CANCELLED"];
const badge = { PENDING: "bg-amber-50 text-amber-700", CONFIRMED: "bg-emerald-50 text-emerald-700", COMPLETED: "bg-blue-50 text-blue-700", REJECTED: "bg-red-50 text-red-700", CANCELLED: "bg-slate-100 text-slate-600" };
const titleCase = (value = "") => value.charAt(0) + value.slice(1).toLowerCase();
const date = (value) => value ? new Date(value).toLocaleDateString() : "—";

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const loadBookings = useCallback(async () => {
    try {
      setLoading(true); setError("");
      const { data } = await api.get("/admin/bookings", { params: { status, limit: 100 } });
      setBookings(data.bookings || []);
    } catch (requestError) { setError(requestError.response?.data?.message || "Unable to load platform bookings."); }
    finally { setLoading(false); }
  }, [status]);
  useEffect(() => {
    // Fetch booking records when the selected status changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadBookings();
  }, [loadBookings]);

  return <div className="min-h-screen bg-slate-50">
    <header className="border-b border-slate-200 bg-white"><div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8"><Link to="/admin" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"><ArrowLeft size={17}/> Admin dashboard</Link><div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div className="flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"><CalendarDays size={23}/></div><div><h1 className="text-3xl font-bold text-slate-900">Platform bookings</h1><p className="mt-1 text-sm text-slate-500">View booking activity across every listed workspace.</p></div></div><select aria-label="Filter bookings by status" value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="">All statuses</option>{statuses.map((item) => <option key={item} value={item}>{titleCase(item)}</option>)}</select></div></div></header>
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">{error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}<section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">{loading ? <div className="flex min-h-52 items-center justify-center"><LoaderCircle size={30} className="animate-spin text-blue-600"/></div> : bookings.length ? <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">Workspace</th><th className="px-5 py-4">Customer</th><th className="px-5 py-4">Owner</th><th className="px-5 py-4">Dates</th><th className="px-5 py-4">Status</th></tr></thead><tbody className="divide-y divide-slate-100">{bookings.map((booking) => <tr key={booking._id}><td className="px-5 py-4"><div className="font-semibold text-slate-900">{booking.workspace?.name || "Workspace removed"}</div><div className="mt-1 text-xs text-slate-500">{titleCase(booking.bookingType)} · Ref {booking._id.slice(-7)}</div></td><td className="px-5 py-4"><div className="font-medium text-slate-800">{booking.user?.name || "Account removed"}</div><div className="text-xs text-slate-500">{booking.user?.email || ""}</div></td><td className="px-5 py-4"><div className="font-medium text-slate-800">{booking.owner?.name || "Account removed"}</div><div className="text-xs text-slate-500">{booking.owner?.email || ""}</div></td><td className="px-5 py-4 text-slate-600">{date(booking.startDate)} – {date(booking.endDate)}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badge[booking.status] || badge.PENDING}`}>{titleCase(booking.status)}</span></td></tr>)}</tbody></table></div> : <div className="px-6 py-16 text-center"><CalendarDays className="mx-auto text-slate-300" size={34}/><h2 className="mt-3 font-semibold text-slate-800">No bookings found</h2><p className="mt-1 text-sm text-slate-500">There are no booking requests matching this status.</p></div>}</section></main>
  </div>;
}
export default AdminBookings;