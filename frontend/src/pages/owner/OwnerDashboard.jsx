import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Building2,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  MessageCircle,
  MessageSquare,
  Plus,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
 
const dateLabel = (value) => value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Dates not set";
const statusTone = (status) => status === "PENDING" ? "bg-amber-50 text-amber-800" : status === "CONFIRMED" || status === "APPROVED" ? "bg-emerald-50 text-emerald-800" : status === "REJECTED" ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-600";
 
const quickActions = [
  { label: "Add workspace", to: "/owner/spaces/new", description: "Create a listing", icon: Plus, tone: "from-teal-500 to-emerald-600" },
  { label: "Manage spaces", to: "/owner/spaces", description: "Edit listings and details", icon: Building2, tone: "from-blue-500 to-indigo-600" },
  { label: "Booking requests", to: "/owner/bookings", description: "Review customer requests", icon: CalendarCheck, tone: "from-violet-500 to-purple-600" },
  { label: "Availability", to: "/owner/availability", description: "Update hours and blocked dates", icon: CalendarClock, tone: "from-amber-500 to-orange-600" },
  { label: "Inquiries", to: "/owner/inquiries", description: "Respond to questions", icon: MessageSquare, tone: "from-sky-500 to-blue-600" },
  { label: "Meetings", to: "/owner/meetings", description: "Coordinate team expectations", icon: MessageCircle, tone: "from-rose-500 to-pink-600" },
  { label: "Analytics", to: "/owner/analytics", description: "Review listing performance", icon: BarChart3, tone: "from-cyan-500 to-teal-600" },
];
 
function OwnerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
 
  useEffect(() => {
    let active = true;
    Promise.all([
        api.get("/analytics/owner"),
        api.get("/bookings/owner"),
        api.get("/workspaces/owner/my-spaces"),
      ])
      .then(([analyticsResponse, bookingsResponse, spacesResponse]) => {
        if (!active) return;
        setStats(analyticsResponse.data || {});
        setBookings(bookingsResponse.data?.bookings || []);
        setSpaces(spacesResponse.data?.workspaces || []);
        setError("");
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || "Unable to load owner dashboard data.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [refreshKey]);
 
  const refreshDashboard = () => {
    if (loading) return;
    setLoading(true);
    setRefreshKey((current) => current + 1);
  };
 
  const pendingBookings = bookings.filter((booking) => booking.status === "PENDING");
  const metrics = [
    { label: "Workspaces", value: stats ? (stats.spaces ?? 0) : "—", icon: Building2, tone: "from-blue-500 to-indigo-600" },
    { label: "Booking requests", value: stats ? (stats.bookings ?? bookings.length) : "—", icon: CalendarCheck, tone: "from-violet-500 to-purple-600" },
    { label: "Awaiting review", value: stats ? (stats.pendingBookings ?? pendingBookings.length) : "—", icon: Clock3, tone: "from-amber-500 to-orange-600" },
    { label: "Confirmed", value: stats ? (stats.confirmedBookings ?? bookings.filter((booking) => booking.status === "CONFIRMED").length) : "—", icon: CheckCircle2, tone: "from-emerald-500 to-teal-600" },
  ];
 
  return (
    <div className="min-h-screen text-slate-900">
      <header className="px-4 pt-5 sm:px-6 sm:pt-7 lg:px-10">
        <div className="owner-hero relative isolate mx-auto flex max-w-7xl items-center justify-between gap-4 overflow-hidden rounded-[2rem] bg-[#0e2a2d] px-6 py-8 text-white sm:px-10 sm:py-11">
          <img src="/images/workspace-lounge.webp" alt="" aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-35" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0e2a2d] via-[#0e2a2d]/90 to-[#0e2a2d]/30" />
          <div className="min-w-0">
            <span className="dark-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-teal-200"><Building2 size={13} /> Owner operations</span>
            <h1 className="mt-4 truncate text-2xl font-extrabold tracking-tight sm:text-4xl">Welcome back, {user?.name || "Space owner"}.</h1>
            <p className="mt-3 text-sm leading-6 text-white/75 sm:text-base">A clear view of your workspaces, bookings and requests.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/owner/spaces/new" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-teal-50"><Plus size={16} /> Add a workspace</Link>
              <Link to="/owner/bookings" className="dark-glass inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"><CalendarCheck size={16} /> Booking requests</Link>
            </div>
          </div>
          <button type="button" onClick={refreshDashboard} disabled={loading} aria-label="Refresh dashboard" className="dark-glass inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white transition hover:bg-white/15 disabled:opacity-50"><RefreshCw size={16} className={loading ? "animate-spin" : ""} /><span className="hidden sm:inline">Refresh</span></button>
        </div>
      </header>
 
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        {error && <div role="alert" className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"><AlertCircle size={18} className="mt-0.5 shrink-0" /><div className="flex-1">{error}</div><button type="button" onClick={refreshDashboard} className="font-semibold underline">Retry</button></div>}
 
        {/* Metrics */}
        <section aria-label="Owner statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {metrics.map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lg">
              <span className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${tone} opacity-10 transition duration-500 group-hover:scale-150`} />
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${tone} text-white shadow-md`}><Icon size={20} /></span>
              <p className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-950">{loading ? <LoaderCircle size={24} className="animate-spin text-slate-300" /> : value}</p>
              <p className="mt-1 text-sm font-medium text-slate-500">{label}</p>
            </div>
          ))}
        </section>
 
        {/* Quick actions */}
        <section className="mt-10" aria-label="Owner management">
          <div className="flex items-end justify-between"><div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-blue-700">Management</p><h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-950">Quick actions</h2></div></div>
          <nav aria-label="Owner management" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
            {quickActions.map(({ label, to, description, icon: Icon, tone }) => (
              <Link key={to} to={to} className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${tone} text-white shadow-md`}><Icon size={18} /></span>
                <span className="mt-3 text-sm font-bold text-slate-900">{label}</span>
                <span className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-slate-500">{description}</span>
              </Link>
            ))}
          </nav>
        </section>
 
        {/* Lists */}
        <div className="mt-10 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <section aria-labelledby="booking-requests-heading" className="min-w-0 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
            <div className="flex items-end justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-blue-700">Recent activity</p><h2 id="booking-requests-heading" className="mt-1 text-xl font-extrabold tracking-tight text-slate-950">Booking requests</h2></div><Link to="/owner/bookings" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-900">View all <ArrowRight size={15} /></Link></div>
            {loading ? <div className="flex min-h-40 items-center justify-center text-sm text-slate-500"><LoaderCircle size={20} className="mr-2 animate-spin text-blue-700" />Loading requests…</div> : bookings.length === 0 ? <div className="mt-5 rounded-2xl bg-slate-50 py-10 text-center"><CalendarCheck size={28} className="mx-auto text-slate-300" /><p className="mt-3 text-sm font-semibold text-slate-800">No booking requests yet</p><p className="mt-1 text-sm text-slate-500">New requests will appear here.</p></div> : <div className="mt-4 divide-y divide-slate-100">
              {bookings.slice(0, 6).map((booking) => (
                <div key={booking._id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-violet-100 text-sm font-bold text-blue-800">{booking.user?.name?.trim()?.charAt(0)?.toUpperCase() || "U"}</span>
                    <div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-900">{booking.user?.name || "Workspace user"}<span className="font-normal text-slate-500"> · {booking.workspace?.name || "Workspace"}</span></p><p className="mt-0.5 text-xs text-slate-500">{dateLabel(booking.startDate)} – {dateLabel(booking.endDate)} · {booking.bookingType?.toLowerCase() || "booking"}</p></div>
                  </div>
                  <span className={`w-fit shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusTone(booking.status)}`}>{booking.status}</span>
                </div>
              ))}
            </div>}
            <div className="mt-5 rounded-2xl bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-900">Booking counts reflect your account data. This platform does not process payments or report collected revenue.</div>
          </section>
 
          <section aria-labelledby="my-spaces-heading" className="min-w-0 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
            <div className="flex items-end justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-blue-700">Listing status</p><h2 id="my-spaces-heading" className="mt-1 text-xl font-extrabold tracking-tight text-slate-950">My workspaces</h2></div><Link to="/owner/spaces" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-900">Manage <ArrowRight size={15} /></Link></div>
            {loading ? <div className="flex min-h-40 items-center justify-center text-sm text-slate-500"><LoaderCircle size={20} className="mr-2 animate-spin text-blue-700" />Loading listings…</div> : spaces.length === 0 ? <div className="mt-5 rounded-2xl bg-slate-50 py-10 text-center"><Building2 size={28} className="mx-auto text-slate-300" /><p className="mt-3 text-sm font-semibold text-slate-800">No spaces listed</p><Link to="/owner/spaces/new" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-blue-700">Add your first workspace <ArrowRight size={14} /></Link></div> : <div className="mt-4 space-y-2">
              {spaces.slice(0, 6).map((space) => {
                const status = space.verificationStatus === "APPROVED" ? (space.isActive ? (space.availability || "AVAILABLE") : "INACTIVE") : space.verificationStatus || "PENDING";
                const image = space.images?.find((url) => typeof url === "string" && url.trim()) || "/images/workspace-lounge.webp";
                return <Link key={space._id} to={`/owner/spaces/edit/${space._id}`} className="group flex items-center gap-3 rounded-2xl p-2 transition hover:bg-slate-50"><img src={image} alt="" aria-hidden="true" className="h-14 w-[4.5rem] shrink-0 rounded-xl object-cover ring-1 ring-slate-200" loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/images/workspace-lounge.webp"; }} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-900 group-hover:text-blue-800">{space.name}</span><span className="mt-1 block truncate text-xs text-slate-500">{[space.location?.city, space.location?.state].filter(Boolean).join(", ") || "Location not set"}</span></span><span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${statusTone(status)}`}>{status}</span></Link>;
              })}
            </div>}
            <Link to="/owner/spaces/new" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"><Plus size={16} /> Add workspace</Link>
          </section>
        </div>
      </main>
    </div>
  );
}
 
export default OwnerDashboard;