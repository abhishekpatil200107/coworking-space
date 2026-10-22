import { ArrowRight, CalendarCheck, Heart, MessageSquare, Search, Sparkles, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
 
const dashboardLinks = [
  { to: "/spaces", label: "Explore spaces", description: "Search real listings by location, type and capacity.", icon: Search, tone: "from-blue-500 to-indigo-600" },
  { to: "/dashboard/smart-matching", label: "Smart matching", description: "Compare options against your workspace requirements.", icon: Sparkles, tone: "from-violet-500 to-purple-600" },
  { to: "/dashboard/bookings", label: "My bookings", description: "Review booking requests and their current status.", icon: CalendarCheck, tone: "from-emerald-500 to-teal-600" },
  { to: "/dashboard/inquiries", label: "My inquiries", description: "Follow up with workspace owners.", icon: MessageSquare, tone: "from-sky-500 to-blue-600" },
  { to: "/dashboard/favorites", label: "Saved spaces", description: "Return to workspaces you have bookmarked.", icon: Heart, tone: "from-rose-500 to-pink-600" },
  { to: "/dashboard/meetings", label: "Manager meetings", description: "Coordinate requirements with workspace managers.", icon: Users, tone: "from-amber-500 to-orange-600" },
  { to: "/dashboard/teams", label: "Similar teams", description: "Discover teams with compatible preferences.", icon: Users, tone: "from-cyan-500 to-sky-600" },
];
 
const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
 
function UserDashboard() {
  const { user } = useAuth();
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";
 
  return (
    <div className="min-h-[calc(100vh-68px)] text-slate-900">
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-9 lg:px-10">
        {/* Hero */}
        <section className="member-hero relative isolate overflow-hidden rounded-[2rem] bg-[#0f1830] text-white">
          <img src="/images/workspace-lounge.webp" alt="" aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 h-full w-full object-cover opacity-45 lg:w-[60%]" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0f1830] via-[#0f1830]/95 to-[#0f1830]/30" />
          <div className="max-w-3xl px-6 py-10 sm:px-10 sm:py-14 lg:px-12 lg:py-16">
            <span className="dark-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-blue-100">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> {today}
            </span>
            <h1 className="mt-5 max-w-2xl text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-4xl lg:text-[2.9rem]">
              Good to see you, <span className="bg-gradient-to-r from-blue-300 to-teal-200 bg-clip-text text-transparent">{firstName}</span>.<br />Where will you work next?
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300 sm:text-base sm:leading-7">Find the right setting for a focused day, a team session or a new chapter of work.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/spaces" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"><Search size={17} /> Browse workspaces <ArrowRight size={16} /></Link>
              <Link to="/dashboard/smart-matching" className="dark-glass inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"><Sparkles size={16} /> Smart matching</Link>
            </div>
          </div>
        </section>
 
        {/* Tools */}
        <section className="mt-12" aria-labelledby="member-tools-heading">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-blue-700">Member tools</p>
              <h2 id="member-tools-heading" className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950">Your workspace journey</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-slate-500">Explore, save your favourites and keep track of requests from one place.</p>
          </div>
 
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {dashboardLinks.map(({ to, label, description, icon: Icon, tone }) => (
              <Link key={to + label} to={to} className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg">
                <span className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${tone} opacity-[0.08] transition duration-500 group-hover:scale-150 group-hover:opacity-15`} />
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${tone} text-white shadow-lg`}><Icon size={22} /></span>
                <h3 className="mt-5 text-base font-bold text-slate-900">{label}</h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-500">{description}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700">Open <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></span>
              </Link>
            ))}
          </div>
        </section>
 
        {/* Matching CTA */}
        <section aria-labelledby="matching-heading" className="relative mt-12 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#3646c6] via-[#2f3ca0] to-[#1a2152] p-7 text-white sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-violet-400/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-teal-300/20 blur-3xl" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="dark-glass flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"><Sparkles size={26} /></span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-blue-200">Make your search count</p>
                <h2 id="matching-heading" className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">Set up your space preferences.</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100/85">Add your location, team size, budget and work style to compare spaces that fit your needs.</p>
              </div>
            </div>
            <Link to="/dashboard/smart-matching" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50">Set up matching <ArrowRight size={16} /></Link>
          </div>
        </section>
      </main>
    </div>
  );
}
 
export default UserDashboard;