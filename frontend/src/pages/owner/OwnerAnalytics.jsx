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

  const metrics = stats ? [
    { label: "My spaces", value: stats.spaces, icon: Building2 },
    { label: "All booking requests", value: stats.bookings, icon: CalendarCheck },
    { label: "Pending bookings", value: stats.pendingBookings, icon: Clock3 },
    { label: "Confirmed bookings", value: stats.confirmedBookings, icon: CheckCircle2 },
    { label: "Pending inquiries", value: stats.pendingInquiries, icon: MessageSquare },
    { label: "Pending meetings", value: stats.pendingMeetings, icon: Users },
    { label: "Current confirmed monthly booking rates", value: `₹${Number(stats.confirmedMonthlyBookingValue || 0).toLocaleString("en-IN")}`, icon: IndianRupee },
  ] : [];

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <header className="border-b border-slate-200 bg-white"><div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8"><Link to="/owner" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-700"><ArrowLeft size={17} /> Back to Owner Dashboard</Link><div className="mt-5 flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><BarChart3 size={22} /></span><div><h1 className="text-3xl font-semibold tracking-tight text-slate-950">Workspace analytics</h1><p className="mt-1 text-sm text-slate-600">Live performance indicators from your listings and requests.</p></div></div></div></header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {loading ? <div className="flex min-h-64 items-center justify-center border-y border-slate-200 text-sm text-slate-500"><LoaderCircle size={24} className="mr-2 animate-spin text-blue-700" />Loading analytics…</div> : error ? <p role="alert" className="border-l-4 border-red-500 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : <>
          <section aria-label="Workspace and request metrics" className="border-y border-slate-200 bg-white">
            <div className="divide-y divide-slate-100">
              {metrics.map(({ label, value, icon: Icon }) => <div key={label} className="flex items-center justify-between gap-5 px-4 py-4 sm:px-6"><span className="flex min-w-0 items-center gap-3 text-sm font-medium text-slate-600"><Icon size={17} className="shrink-0 text-blue-700" /><span>{label}</span></span><span className="shrink-0 text-xl font-semibold tracking-tight text-slate-950">{value ?? 0}</span></div>)}
            </div>
          </section>
          <p className="mt-5 border-l-4 border-blue-600 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-900">The monthly figure totals listed monthly rates for current confirmed monthly bookings. It is not a payment or collected-revenue report; this app does not process payments.</p>
        </>}
      </main>
    </div>
  );
}

export default OwnerAnalytics;
