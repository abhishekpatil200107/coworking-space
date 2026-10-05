import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Building2, CalendarCheck, Clock3, LoaderCircle, ShieldCheck, Users } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const dateLabel = (value) => value ? new Date(value).toLocaleDateString() : "—";
const toneStyles = {
  blue: "bg-blue-50 text-blue-600",
  indigo: "bg-indigo-50 text-indigo-600",
  violet: "bg-violet-50 text-violet-600",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  rose: "bg-rose-50 text-rose-600",
};

function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/analytics/admin").then(({ data }) => { if (active) setStats(data); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || "Unable to load platform metrics."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const cards = stats ? [
    { label: "Users", value: stats.users, icon: Users, tone: "blue" },
    { label: "Space owners", value: stats.owners, icon: ShieldCheck, tone: "indigo" },
    { label: "Approved spaces", value: stats.approvedWorkspaces, icon: Building2, tone: "violet" },
    { label: "Booking requests", value: stats.bookings, icon: CalendarCheck, tone: "emerald" },
    { label: "Pending bookings", value: stats.pendingBookings, icon: Clock3, tone: "amber" },
    { label: "Pending listings", value: stats.pendingWorkspaces, icon: Building2, tone: "rose" },
  ] : [];
  const links = [
    { href: "/admin/users", name: "Manage users", description: "Search accounts and control access", icon: Users, tone: "blue" },
    { href: "/admin/workspaces", name: "Approve workspaces", description: "Review owner submissions", icon: Building2, tone: "indigo" },
    { href: "/admin/bookings", name: "View bookings", description: "Monitor platform reservations", icon: CalendarCheck, tone: "emerald" },
    { href: "/admin/analytics", name: "Platform analytics", description: "Inspect conversion and satisfaction KPIs", icon: BarChart3, tone: "violet" },
  ];

  return <div className="min-h-screen bg-slate-50">
    <header className="border-b border-slate-200 bg-white"><div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"><p className="text-sm font-semibold text-blue-600">Administrator workspace</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Welcome back, {user?.name || "Admin"}</h1><p className="mt-2 text-sm text-slate-500">Live operations overview and platform controls.</p></div></header>
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {error && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading ? <div className="flex min-h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white"><LoaderCircle size={32} className="animate-spin text-blue-600"/></div> : <>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{cards.map((card) => { const Icon = card.icon; return <article key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-slate-500">{card.label}</p><p className="mt-2 text-3xl font-bold text-slate-900">{card.value ?? 0}</p></div><span className={`flex h-11 w-11 items-center justify-center rounded-xl ${toneStyles[card.tone]}`}><Icon size={21}/></span></div></article>; })}</div>
        <section className="mt-8"><div className="mb-4"><h2 className="text-xl font-bold text-slate-900">Management</h2><p className="mt-1 text-sm text-slate-500">Open an operational view to review or manage platform records.</p></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{links.map((item) => { const Icon = item.icon; return <Link key={item.href} to={item.href} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"><span className={`flex h-11 w-11 items-center justify-center rounded-xl ${toneStyles[item.tone]}`}><Icon size={21}/></span><h3 className="mt-4 font-bold text-slate-900">{item.name}</h3><p className="mt-1 text-sm leading-5 text-slate-500">{item.description}</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-600">Open <ArrowRight size={15} className="transition group-hover:translate-x-1"/></span></Link>; })}</div></section>
        <section className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="font-bold text-slate-900">Recent accounts</h2><p className="text-xs text-slate-500">Latest user and owner registrations</p></div><Link to="/admin/users" className="text-sm font-semibold text-blue-600">All users</Link></div><div className="divide-y divide-slate-100">{stats?.recentUsers?.length ? stats.recentUsers.map((person) => <div key={person._id} className="flex items-center justify-between gap-3 px-5 py-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-800">{person.name}</p><p className="truncate text-xs text-slate-500">{person.email}</p></div><div className="shrink-0 text-right"><p className="text-xs font-medium text-slate-600">{person.role === "SPACE_OWNER" ? "Space owner" : "User"}</p><p className="text-[11px] text-slate-400">{dateLabel(person.createdAt)}</p></div></div>) : <p className="px-5 py-8 text-sm text-slate-500">No registered accounts yet.</p>}</div></div>
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="font-bold text-slate-900">Recent bookings</h2><p className="text-xs text-slate-500">Latest booking requests across the platform</p></div><Link to="/admin/bookings" className="text-sm font-semibold text-blue-600">All bookings</Link></div><div className="divide-y divide-slate-100">{stats?.recentBookings?.length ? stats.recentBookings.map((booking) => <div key={booking._id} className="flex items-center justify-between gap-3 px-5 py-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-800">{booking.workspace?.name || "Workspace"}</p><p className="truncate text-xs text-slate-500">{booking.user?.name || "Customer"} · {dateLabel(booking.createdAt)}</p></div><span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">{booking.status}</span></div>) : <p className="px-5 py-8 text-sm text-slate-500">No booking activity yet.</p>}</div></div>
        </section>
      </>}
    </main>
  </div>;
}
export default AdminDashboard;