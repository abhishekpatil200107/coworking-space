import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Building2,
  CalendarCheck,
  Clock3,
  LoaderCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
 
const dateLabel = (value) => value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";
const statusTone = (status) => status === "PENDING" ? "bg-amber-50 text-amber-800" : status === "CONFIRMED" || status === "APPROVED" ? "bg-emerald-50 text-emerald-800" : status === "REJECTED" ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-600";
 
const adminLinks = [
  { href: "/admin/users", name: "Manage users", description: "Search accounts and control access", icon: Users, tone: "from-blue-500 to-indigo-600" },
  { href: "/admin/workspaces", name: "Review listings", description: "Approve or reject submissions", icon: Building2, tone: "from-violet-500 to-purple-600" },
  { href: "/admin/bookings", name: "View bookings", description: "Monitor platform reservations", icon: CalendarCheck, tone: "from-emerald-500 to-teal-600" },
  { href: "/admin/analytics", name: "Analytics", description: "Inspect platform performance", icon: BarChart3, tone: "from-amber-500 to-orange-600" },
];
 
function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
 
  useEffect(() => {
    let active = true;
    api.get("/analytics/admin")
      .then(({ data }) => { if (active) setStats(data); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || "Unable to load platform metrics."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
 
  const metrics = [
    { label: "Registered users", value: stats?.users ?? "—", icon: Users, tone: "from-blue-500 to-indigo-600" },
    { label: "Space owners", value: stats?.owners ?? "—", icon: ShieldCheck, tone: "from-violet-500 to-purple-600" },
    { label: "Approved listings", value: stats?.approvedWorkspaces ?? "—", icon: Building2, tone: "from-emerald-500 to-teal-600" },
    { label: "Booking requests", value: stats?.bookings ?? "—", icon: CalendarCheck, tone: "from-sky-500 to-blue-600" },
    { label: "Pending bookings", value: stats?.pendingBookings ?? "—", icon: Clock3, tone: "from-amber-500 to-orange-600" },
    { label: "Pending listings", value: stats?.pendingWorkspaces ?? "—", icon: Building2, tone: "from-rose-500 to-pink-600" },
  ];
 
  return (
    <div className="min-h-screen text-slate-900">
      <header className="px-4 pt-5 sm:px-6 sm:pt-7 lg:px-10">
        <div className="admin-hero relative isolate mx-auto flex max-w-7xl items-center justify-between gap-5 overflow-hidden rounded-[2rem] bg-[#17172e] px-6 py-8 text-white sm:px-10 sm:py-11">
          <img src="/images/workspace-collaboration.webp" alt="" aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#17172e] via-[#17172e]/90 to-[#17172e]/35" />
          <div className="min-w-0">
            <span className="dark-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-violet-200"><ShieldCheck size={13} /> Platform administration</span>
            <h1 className="mt-4 truncate text-2xl font-extrabold tracking-tight sm:text-4xl">Welcome back, {user?.name || "Admin"}.</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 sm:text-base">Review activity, manage listings and keep platform operations moving.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/admin/workspaces" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-50"><Building2 size={16} /> Review listings <ArrowRight size={15} /></Link>
              <Link to="/admin/analytics" className="dark-glass inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"><BarChart3 size={16} /> Analytics</Link>
            </div>
          </div>
          <div className="hidden shrink-0 sm:block"><span className="dark-glass flex h-20 w-20 items-center justify-center rounded-3xl text-white"><ShieldCheck size={36} /></span></div>
        </div>
      </header>
 
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        {error && <p role="alert" className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {loading ? <div className="flex min-h-64 items-center justify-center text-sm text-slate-500"><LoaderCircle size={23} className="mr-2 animate-spin text-blue-700" />Loading platform metrics…</div> : (
          <>
            {/* Metrics */}
            <section aria-label="Platform metrics" className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              {metrics.map(({ label, value, icon: Icon, tone }) => (
                <div key={label} className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <span className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${tone} opacity-10 transition duration-500 group-hover:scale-150`} />
                  <span className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${tone} text-white shadow-md`}><Icon size={20} /></span>
                  <p className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-950">{value ?? 0}</p>
                  <p className="mt-1 text-sm font-medium text-slate-500">{label}</p>
                </div>
              ))}
            </section>
 
            {/* Management */}
            <section className="mt-12" aria-labelledby="admin-management-heading">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-blue-700">Operations</p><h2 id="admin-management-heading" className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950">Management overview</h2></div>
                <Link to="/admin/analytics" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-900">Open analytics <ArrowRight size={15} /></Link>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {adminLinks.map(({ href, name, description, icon: Icon, tone }) => (
                  <Link key={href} to={href} className="group rounded-3xl border border-slate-200 bg-white p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                    <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${tone} text-white shadow-lg`}><Icon size={22} /></span>
                    <h3 className="mt-5 font-bold text-slate-900">{name}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-slate-500">{description}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700">Open <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></span>
                  </Link>
                ))}
              </div>
            </section>
 
            {/* Recent */}
            <section className="mt-12 grid gap-6 xl:grid-cols-2">
              <div className="min-w-0 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
                <div className="flex items-end justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-blue-700">New registrations</p><h2 className="mt-1 text-lg font-extrabold text-slate-950">Recent accounts</h2></div><Link to="/admin/users" className="text-sm font-semibold text-blue-700 hover:text-blue-900">All users</Link></div>
                {stats?.recentUsers?.length ? <div className="mt-4 divide-y divide-slate-100">{stats.recentUsers.map((person) => (
                  <div key={person._id} className="flex items-center gap-3 py-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-violet-100 text-sm font-bold text-blue-800">{person.name?.trim()?.charAt(0)?.toUpperCase() || "U"}</span>
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-800">{person.name}</p><p className="truncate text-xs text-slate-500">{person.email}</p></div>
                    <div className="shrink-0 text-right"><p className="text-xs font-semibold text-slate-600">{person.role === "SPACE_OWNER" ? "Space owner" : "User"}</p><p className="text-[11px] text-slate-400">{dateLabel(person.createdAt)}</p></div>
                  </div>
                ))}</div> : <p className="mt-4 rounded-2xl bg-slate-50 py-8 text-center text-sm text-slate-500">No registered accounts yet.</p>}
              </div>
 
              <div className="min-w-0 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
                <div className="flex items-end justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-blue-700">Platform activity</p><h2 className="mt-1 text-lg font-extrabold text-slate-950">Recent bookings</h2></div><Link to="/admin/bookings" className="text-sm font-semibold text-blue-700 hover:text-blue-900">All bookings</Link></div>
                {stats?.recentBookings?.length ? <div className="mt-4 divide-y divide-slate-100">{stats.recentBookings.map((booking) => (
                  <div key={booking._id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-800">{booking.workspace?.name || "Workspace"}</p><p className="truncate text-xs text-slate-500">{booking.user?.name || "Customer"} · {dateLabel(booking.createdAt)}</p></div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusTone(booking.status)}`}>{booking.status}</span>
                  </div>
                ))}</div> : <p className="mt-4 rounded-2xl bg-slate-50 py-8 text-center text-sm text-slate-500">No booking activity yet.</p>}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
 
export default AdminDashboard;