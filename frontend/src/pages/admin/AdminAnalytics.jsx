import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BarChart3, Building2, CalendarCheck, LoaderCircle, SearchCheck, Star, Users } from "lucide-react";
import api from "../../services/api";

function AdminAnalytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/analytics/admin").then(({ data }) => { if (active) setStats(data); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || "Unable to load platform KPIs."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const metrics = stats ? [
    { label: "Registered users", value: stats.users, icon: Users, hint: `${stats.owners} space owners` },
    { label: "Approved workspaces", value: stats.approvedWorkspaces, icon: Building2, hint: `${stats.pendingWorkspaces} awaiting review` },
    { label: "Booking requests", value: stats.bookings, icon: CalendarCheck, hint: `${stats.pendingBookings} pending` },
    { label: "Booking completion", value: `${stats.bookingCompletionRate}%`, icon: CalendarCheck, hint: `${stats.completedBookings} completed bookings` },
    { label: "Search-to-booking", value: `${stats.searchToBookingConversionRate}%`, icon: SearchCheck, hint: `${stats.convertedSearcherCount} of ${stats.searcherCount} tracked browser sessions booked` },
    { label: "Average match score", value: stats.smartMatchSessions ? `${stats.averageMatchAccuracy}%` : "—", icon: BarChart3, hint: `${stats.smartMatchSessions} tracked matching sessions` },
    { label: "Customer satisfaction", value: stats.averageSatisfaction == null ? "—" : `${stats.averageSatisfaction} / 5`, icon: Star, hint: stats.reviewCount ? `${stats.reviewCount} verified reviews` : "Available after eligible customers review" },
  ] : [];

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <header className="border-b border-slate-200 bg-white"><div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8"><Link to="/admin" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-700"><ArrowLeft size={17} /> Admin dashboard</Link><div className="mt-5 flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><BarChart3 size={22} /></span><div><h1 className="text-3xl font-semibold tracking-tight text-slate-950">Platform analytics</h1><p className="mt-1 text-sm text-slate-600">KPI values are computed from current platform activity, not sample figures.</p></div></div></div></header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {loading ? <div className="flex min-h-64 items-center justify-center border-y border-slate-200 text-sm text-slate-500"><LoaderCircle className="mr-2 animate-spin text-blue-700" size={24} />Loading platform KPIs…</div> : error ? <p role="alert" className="border-l-4 border-red-500 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : <>
          <section aria-label="Platform key performance indicators" className="border-y border-slate-200 bg-white">
            <div className="divide-y divide-slate-100">
              {metrics.map(({ label, value, icon: Icon, hint }) => <div key={label} className="flex items-center justify-between gap-5 px-4 py-4 sm:px-6"><span className="flex min-w-0 items-center gap-3"><Icon size={17} className="shrink-0 text-blue-700" /><span className="min-w-0"><span className="block text-sm font-semibold text-slate-900">{label}</span><span className="mt-0.5 block text-xs leading-5 text-slate-500">{hint}</span></span></span><span className="shrink-0 text-xl font-semibold tracking-tight text-slate-950">{value}</span></div>)}
            </div>
          </section>
          <p className="mt-5 border-l-4 border-slate-400 bg-white px-4 py-3 text-xs leading-5 text-slate-600"><strong>Metric definitions:</strong> completion = completed requests ÷ all booking requests; search conversion = distinct tracked browser sessions with a search and at least one booking request ÷ tracked browser sessions with a search; match score = mean smart-match score across sessions that used smart matching; satisfaction = mean verified post-stay rating. Anonymous visitor IDs are hashed before storage and analytics sessions expire after {stats.searchAnalyticsRetentionDays || 30} days. Attribution is same-tab/session only; empty denominators are shown as zero or an em dash.</p>
          <div className="mt-5 flex flex-wrap gap-3"><Link to="/admin/users" className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-blue-200">Manage users</Link><Link to="/admin/bookings" className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-blue-200">View bookings</Link></div>
        </>}
      </main>
    </div>
  );
}

export default AdminAnalytics;
