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
  const cards = stats ? [
    { label: "Registered users", value: stats.users, icon: Users, hint: `${stats.owners} space owners` },
    { label: "Approved workspaces", value: stats.approvedWorkspaces, icon: Building2, hint: `${stats.pendingWorkspaces} awaiting review` },
    { label: "Booking requests", value: stats.bookings, icon: CalendarCheck, hint: `${stats.pendingBookings} pending` },
    { label: "Booking completion", value: `${stats.bookingCompletionRate}%`, icon: CalendarCheck, hint: `${stats.completedBookings} completed bookings` },
    { label: "Search-to-booking", value: `${stats.searchToBookingConversionRate}%`, icon: SearchCheck, hint: `${stats.convertedSearcherCount} of ${stats.searcherCount} tracked browser sessions booked` },
    { label: "Average match score", value: stats.smartMatchSessions ? `${stats.averageMatchAccuracy}%` : "—", icon: BarChart3, hint: `${stats.smartMatchSessions} tracked matching sessions` },
    { label: "Customer satisfaction", value: stats.averageSatisfaction == null ? "—" : `${stats.averageSatisfaction} / 5`, icon: Star, hint: stats.reviewCount ? `${stats.reviewCount} verified reviews` : "Available after eligible customers review" },
  ] : [];
  return <div className="min-h-screen bg-slate-50">
    <header className="border-b border-slate-200 bg-white"><div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8"><Link to="/admin" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600"><ArrowLeft size={17} /> Admin dashboard</Link><div className="mt-5 flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600"><BarChart3 size={24} /></span><div><h1 className="text-3xl font-bold text-slate-900">Platform analytics</h1><p className="mt-1 text-sm text-slate-500">KPI values are computed from current platform activity, not sample figures.</p></div></div></div></header>
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {loading ? <div className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white"><LoaderCircle className="animate-spin text-blue-600" size={32} /></div> : error ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p> : <>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{cards.map((card) => { const Icon = card.icon; return <article key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Icon size={20} /></span><p className="mt-4 text-sm font-medium text-slate-500">{card.label}</p><p className="mt-1 text-3xl font-bold text-slate-900">{card.value}</p><p className="mt-2 text-xs text-slate-500">{card.hint}</p></article>; })}</div>
        <p className="mt-5 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-5 text-slate-500"><strong>Metric definitions:</strong> completion = completed requests ÷ all booking requests; search conversion = distinct tracked browser sessions with a search and at least one booking request ÷ tracked browser sessions with a search; match score = mean smart-match score across sessions that used smart matching; satisfaction = mean verified post-stay rating. Anonymous visitor IDs are hashed before storage and analytics sessions expire after {stats.searchAnalyticsRetentionDays || 30} days. Attribution is same-tab/session only; empty denominators are shown as zero or an em dash.</p>
        <div className="mt-5 flex flex-wrap gap-3"><Link to="/admin/users" className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-blue-200">Manage users</Link><Link to="/admin/bookings" className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-blue-200">View bookings</Link></div>
      </>}
    </main>
  </div>;
}

export default AdminAnalytics;