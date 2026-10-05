import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BarChart3, Building2, CalendarCheck, CheckCircle2, Clock3, IndianRupee, LoaderCircle, MessageSquare, Users } from "lucide-react";
import api from "../../services/api";

function OwnerAnalytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    api.get("/analytics/owner").then((response) => { if (active) setStats(response.data); })
      .catch((err) => { if (active) setError(err.response?.data?.message || "Unable to load analytics."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const cards = stats ? [
    { label: "My spaces", value: stats.spaces, icon: Building2 },
    { label: "All booking requests", value: stats.bookings, icon: CalendarCheck },
    { label: "Pending bookings", value: stats.pendingBookings, icon: Clock3 },
    { label: "Confirmed bookings", value: stats.confirmedBookings, icon: CheckCircle2 },
    { label: "Pending inquiries", value: stats.pendingInquiries, icon: MessageSquare },
    { label: "Pending meetings", value: stats.pendingMeetings, icon: Users },
    { label: "Current confirmed monthly booking rates", value: `₹${Number(stats.confirmedMonthlyBookingValue || 0).toLocaleString("en-IN")}`, icon: IndianRupee },
  ] : [];

  return <div className="min-h-screen bg-slate-50"><section className="border-b border-slate-200 bg-white"><div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8"><Link to="/owner" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600"><ArrowLeft size={17} /> Back to Owner Dashboard</Link><div className="mt-5 flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600"><BarChart3 size={24} /></div><div><h1 className="text-3xl font-bold text-slate-900">Workspace Analytics</h1><p className="mt-1 text-sm text-slate-500">Live performance indicators from your listings and requests.</p></div></div></div></section><main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">{loading ? <div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-slate-200 bg-white"><LoaderCircle size={34} className="animate-spin text-blue-600" /></div> : error ? <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p> : <><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cards.map(({ label, value, icon: Icon }) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Icon size={21} /></div><p className="mt-5 text-sm font-medium text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold text-slate-900">{value ?? 0}</p></article>)}</div><p className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-900">The monthly figure totals listed monthly rates for current confirmed monthly bookings. It is not a payment or collected-revenue report; this app does not process payments.</p></>}</main></div>;
}
export default OwnerAnalytics;