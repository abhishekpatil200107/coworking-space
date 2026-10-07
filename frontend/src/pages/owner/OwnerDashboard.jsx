import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle, ArrowRight, BarChart3, Building2, CalendarCheck,
  CalendarClock, CheckCircle2, Clock, LoaderCircle,
  MessageCircle, MessageSquare, Plus, RefreshCw, Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const dateLabel = (value) => value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Dates not set";

function OwnerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [analyticsResponse, bookingsResponse, spacesResponse] = await Promise.all([
        api.get("/analytics/owner"),
        api.get("/bookings/owner"),
        api.get("/workspaces/owner/my-spaces"),
      ]);
      setStats(analyticsResponse.data || {});
      setBookings(bookingsResponse.data?.bookings || []);
      setSpaces(spacesResponse.data?.workspaces || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load owner dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/analytics/owner"), api.get("/bookings/owner"), api.get("/workspaces/owner/my-spaces")])
      .then(([analyticsResponse, bookingsResponse, spacesResponse]) => {
        if (!active) return;
        setStats(analyticsResponse.data || {});
        setBookings(bookingsResponse.data?.bookings || []);
        setSpaces(spacesResponse.data?.workspaces || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || "Unable to load owner dashboard data.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const pendingBookings = bookings.filter((booking) => booking.status === "PENDING");
  const cards = [
    { label: "My workspaces", value: stats?.spaces ?? 0, icon: Building2, color: "blue" },
    { label: "All booking requests", value: stats?.bookings ?? bookings.length, icon: CalendarCheck, color: "emerald" },
    { label: "Pending bookings", value: stats?.pendingBookings ?? pendingBookings.length, icon: Clock, color: "amber" },
    { label: "Confirmed bookings", value: stats?.confirmedBookings ?? 0, icon: CheckCircle2, color: "indigo" },
  ];
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600", emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600", indigo: "bg-indigo-50 text-indigo-600",
  };
  const quickActions = [
    { label: "Add workspace", to: "/owner/spaces/new", description: "Create and submit a workspace listing.", icon: Plus, color: "blue" },
    { label: "Manage spaces", to: "/owner/spaces", description: "Edit your workspace listings and details.", icon: Building2, color: "indigo" },
    { label: "Booking requests", to: "/owner/bookings", description: "Review and manage customer bookings.", icon: CalendarCheck, color: "emerald" },
    { label: "Availability", to: "/owner/availability", description: "Update your schedule and blocked dates.", icon: CalendarClock, color: "amber" },
    { label: "Inquiries", to: "/owner/inquiries", description: "Respond to questions from workspace users.", icon: MessageSquare, color: "blue" },
    { label: "Meetings", to: "/owner/meetings", description: "Coordinate meeting and expectation requests.", icon: MessageCircle, color: "indigo" },
    { label: "Analytics", to: "/owner/analytics", description: "Review workspace and booking performance.", icon: BarChart3, color: "emerald" },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-8 sm:px-6 lg:px-8">
          <div><p className="text-sm font-semibold text-blue-600">Space Owner Dashboard</p><h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Welcome back, {user?.name || "Space Owner"}</h1><p className="mt-2 text-sm text-slate-500">Live data from your listings and booking requests.</p></div>
          <button type="button" onClick={loadDashboard} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"><RefreshCw size={16} className={loading ? "animate-spin" : ""} /><span className="hidden sm:inline">Refresh</span></button>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {error && <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"><AlertCircle size={18} className="mt-0.5 shrink-0" /><div className="flex-1">{error}</div><button type="button" onClick={loadDashboard} className="font-semibold underline">Retry</button></div>}
        <section aria-label="Owner statistics" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ label, value, icon: Icon, color }) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-start justify-between"><div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold text-slate-900">{loading ? <LoaderCircle size={24} className="animate-spin text-slate-400" /> : value}</p></div><div className={`flex h-11 w-11 items-center justify-center rounded-xl ${colorClasses[color]}`}><Icon size={21} /></div></div></article>)}
        </section>

        <section className="mt-8">
          <div className="mb-5"><h2 className="text-xl font-bold text-slate-900">Quick actions</h2><p className="mt-1 text-sm text-slate-500">Open a management page to update your workspace operations.</p></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quickActions.map(({ label, to, description, icon: Icon, color }) => <Link key={to} to={to} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"><span className={`flex h-11 w-11 items-center justify-center rounded-xl ${colorClasses[color]}`}><Icon size={21} /></span><h3 className="mt-4 font-bold text-slate-900">{label}</h3><p className="mt-1 text-sm leading-5 text-slate-500">{description}</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-600">Open <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span></Link>)}
          </div>
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5"><div><h2 className="font-bold text-slate-900">Recent booking requests</h2><p className="mt-1 text-xs text-slate-500">Most recent activity for your spaces</p></div><span className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">{pendingBookings.length} pending</span></div>
            {loading ? <div className="flex min-h-48 items-center justify-center"><LoaderCircle className="animate-spin text-blue-600" /></div> : bookings.length === 0 ? <div className="px-6 py-12 text-center"><CalendarCheck className="mx-auto text-slate-300" size={30} /><p className="mt-3 font-semibold text-slate-800">No booking requests yet</p><p className="mt-1 text-sm text-slate-500">Requests will appear here when users book one of your spaces.</p></div> : <div className="divide-y divide-slate-100">{bookings.slice(0, 5).map((booking) => <div key={booking._id} className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-900">{booking.user?.name || "Workspace user"} <span className="font-normal text-slate-500">· {booking.workspace?.name || "Workspace"}</span></p><p className="mt-1 text-xs text-slate-500">{dateLabel(booking.startDate)} – {dateLabel(booking.endDate)} · {booking.bookingType?.toLowerCase() || "booking"}</p></div><span className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${booking.status === "PENDING" ? "bg-amber-50 text-amber-700" : booking.status === "CONFIRMED" ? "bg-emerald-50 text-emerald-700" : booking.status === "REJECTED" ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-600"}`}>{booking.status}</span></div>)}</div>}
            <div className="border-t border-slate-100 px-6 py-4"><Link to="/owner/bookings" className="text-sm font-semibold text-blue-600 hover:text-blue-700">Manage all booking requests <span aria-hidden="true">→</span></Link></div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-5"><h2 className="font-bold text-slate-900">My spaces</h2><p className="mt-1 text-xs text-slate-500">Current listing status from your account</p></div>
            {loading ? <div className="flex min-h-48 items-center justify-center"><LoaderCircle className="animate-spin text-blue-600" /></div> : spaces.length === 0 ? <div className="px-6 py-10 text-center"><Building2 className="mx-auto text-slate-300" size={30} /><p className="mt-3 text-sm font-semibold text-slate-800">No spaces listed</p><Link to="/owner/spaces/new" className="mt-3 inline-flex text-sm font-semibold text-blue-600">Add your first workspace</Link></div> : <div className="divide-y divide-slate-100">{spaces.slice(0, 5).map((space) => <div key={space._id} className="flex items-center justify-between gap-3 px-6 py-4"><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-900">{space.name}</p><p className="mt-1 truncate text-xs text-slate-500">{space.location?.city}, {space.location?.state}</p></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${space.verificationStatus === "APPROVED" && space.isActive ? "bg-emerald-50 text-emerald-700" : space.verificationStatus === "REJECTED" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>{space.verificationStatus === "APPROVED" ? (space.isActive ? space.availability : "INACTIVE") : space.verificationStatus}</span></div>)}</div>}
            <div className="border-t border-slate-100 px-6 py-4"><Link to="/owner/spaces" className="text-sm font-semibold text-blue-600 hover:text-blue-700">Manage spaces <span aria-hidden="true">→</span></Link></div>
          </section>
        </div>

        <section className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-900"><div className="flex items-start gap-3"><Users size={18} className="mt-0.5 shrink-0 text-blue-600" /><p>Counts and recent activity above come from your account data. Payment collection is not part of this app, so no card reports collected revenue.</p></div></section>
      </main>
    </div>
  );
}

export default OwnerDashboard;
