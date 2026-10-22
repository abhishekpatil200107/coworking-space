import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  BarChart3,
  Bell,
  Building2,
  CalendarCheck,
  CalendarClock,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Heart,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const roleNavigation = {
  USER: {
    heading: "Member workspace",
    accent: "#4259e3",
    items: [
      { label: "Dashboard overview", to: "/dashboard", icon: LayoutDashboard, description: "Your workspace activity" },
      { label: "Explore spaces", to: "/spaces", icon: Search, description: "Find a place to work" },
      { label: "Smart matching", to: "/dashboard/smart-matching", icon: Sparkles, description: "Compare spaces to your needs" },
      { label: "My bookings", to: "/dashboard/bookings", icon: CalendarCheck, description: "Requests and reservations" },
      { label: "My inquiries", to: "/dashboard/inquiries", icon: MessageSquare, description: "Messages to workspace owners" },
      { label: "Saved spaces", to: "/dashboard/favorites", icon: Heart, description: "Your bookmarked listings" },
      { label: "Manager meetings", to: "/dashboard/meetings", icon: CalendarClock, description: "Upcoming workspace calls" },
      { label: "Similar teams", to: "/dashboard/teams", icon: Users, description: "Discover compatible teams" },
      { label: "Notifications", to: "/notifications", icon: Bell, description: "Updates and reminders" },
    ],
  },
  SPACE_OWNER: {
    heading: "Owner workspace",
    accent: "#0f766e",
    items: [
      { label: "Dashboard overview", to: "/owner", icon: LayoutDashboard, description: "Your spaces and activity" },
      { label: "My workspaces", to: "/owner/spaces", icon: Building2, description: "Listings and details" },
      { label: "Add a workspace", to: "/owner/spaces/new", icon: Plus, description: "Submit a new listing" },
      { label: "Booking requests", to: "/owner/bookings", icon: CalendarCheck, description: "Review customer requests" },
      { label: "Availability", to: "/owner/availability", icon: CalendarClock, description: "Hours and blocked dates" },
      { label: "Inquiries", to: "/owner/inquiries", icon: Mail, description: "Reply to customer questions" },
      { label: "Meetings", to: "/owner/meetings", icon: Users, description: "Coordinate with teams" },
      { label: "Workspace analytics", to: "/owner/analytics", icon: BarChart3, description: "Listing and request trends" },
      { label: "Notifications", to: "/notifications", icon: Bell, description: "Updates and reminders" },
    ],
  },
  ADMIN: {
    heading: "Platform administration",
    accent: "#7c3aed",
    items: [
      { label: "Dashboard overview", to: "/admin", icon: LayoutDashboard, description: "Platform activity at a glance" },
      { label: "Review workspaces", to: "/admin/workspaces", icon: Building2, description: "Approve or reject listings" },
      { label: "Manage users", to: "/admin/users", icon: ShieldCheck, description: "Accounts and access" },
      { label: "View bookings", to: "/admin/bookings", icon: CalendarCheck, description: "Platform reservations" },
      { label: "Platform analytics", to: "/admin/analytics", icon: BarChart3, description: "Performance and conversion" },
      { label: "Notifications", to: "/notifications", icon: Bell, description: "Updates and reminders" },
    ],
  },
};

function DashboardNavigation({ items, onNavigate, compact = false }) {
  return (
    <nav aria-label="Dashboard features" className={compact ? "space-y-1.5" : "space-y-1"}>
      {items.map(({ label, to, icon: Icon, description }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/dashboard" || to === "/owner" || to === "/admin"}
          onClick={onNavigate}
          className={({ isActive }) => `group flex items-center gap-3 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${compact ? "min-h-[62px] px-3.5 py-3" : "min-h-11 px-3 py-2.5"} ${isActive ? "dashboard-nav-active text-white" : compact ? "text-slate-600 hover:bg-white hover:text-slate-950" : "text-slate-300 hover:bg-white/[0.07] hover:text-white"}`}
        >
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${compact ? "bg-slate-100 text-slate-500 group-aria-[current=page]:bg-white/20 group-aria-[current=page]:text-white" : "bg-white/[0.06] text-slate-400 group-hover:bg-white/10 group-hover:text-white group-aria-[current=page]:bg-white/20 group-aria-[current=page]:text-white"}`}><Icon size={18} /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold leading-5">{label}</span>
            {compact && <span className={`mt-0.5 block text-xs leading-4 opacity-70`}>{description}</span>}
          </span>
          {compact && <ArrowUpRight size={15} className="shrink-0 opacity-50" />}
        </NavLink>
      ))}
    </nav>
  );
}

function DashboardLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeButtonRef = useRef(null);
  const menuButtonRef = useRef(null);
  const config = roleNavigation[user?.role] || roleNavigation.USER;

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    const menuButton = menuButtonRef.current;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      menuButton?.focus();
    };
  }, [menuOpen]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const closeOnHistoryNavigation = () => closeMenu();
    window.addEventListener("popstate", closeOnHistoryNavigation);
    return () => window.removeEventListener("popstate", closeOnHistoryNavigation);
  }, []);

  const handleLogout = () => {
    closeMenu();
    logout();
  };

  const sidebar = (
    <>
      <div className="flex items-center gap-3 border-b border-white/10 px-6 py-5">
        <span className="dashboard-brand-mark flex h-11 w-11 items-center justify-center rounded-2xl text-white"><Building2 size={22} /></span>
        <span className="min-w-0"><span className="block font-display text-lg font-extrabold tracking-tight text-white">SmartSpace</span><span className="block text-xs font-medium text-slate-400">{config.heading}</span></span>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-5">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Workspace</p>
        <DashboardNavigation items={config.items} onNavigate={closeMenu} />
      </div>
      <div className="border-t border-white/10 p-4">
        <div className="dark-glass flex items-center gap-3 rounded-xl px-3 py-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-white to-slate-200 text-sm font-bold text-slate-800">{user?.name?.trim()?.charAt(0)?.toUpperCase() || "S"}</span>
          <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-white">{user?.name || "SmartSpace member"}</span><span className="block truncate text-xs text-slate-400">{user?.email || config.heading}</span></span>
        </div>
        <div className="mt-3 flex gap-2">
          <Link to="/" onClick={closeMenu} className="flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"><ArrowUpRight size={15} /> Public site</Link>
          <button type="button" onClick={handleLogout} className="flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/15 hover:text-rose-200"><LogOut size={15} /> Sign out</button>
        </div>
      </div>
    </>
  );

  return (
    <div className="dashboard-shell min-h-screen bg-[#f4f6fc] lg:pl-[276px]" style={{ "--role-accent": config.accent }}>
      <aside className="dashboard-sidebar fixed inset-y-0 left-0 z-40 hidden w-[276px] flex-col lg:flex">{sidebar}</aside>
      <div className="min-h-screen min-w-0">
        <header className="dashboard-topbar sticky top-0 z-30 flex h-[68px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button ref={menuButtonRef} type="button" onClick={() => setMenuOpen(true)} aria-label="Open dashboard menu" aria-haspopup="dialog" aria-expanded={menuOpen} className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:hidden"><Menu size={20} /></button>
            <span className="hidden h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white sm:flex lg:hidden"><Building2 size={18} /></span>
            <div><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-slate-400">{config.heading}</p><p className="font-display text-sm font-bold text-slate-900">Welcome, {user?.name?.trim()?.split(/\s+/)[0] || "there"} <span aria-hidden="true">👋</span></p></div>
          </div>
          <Link to="/" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-xs transition hover:border-slate-300 hover:text-slate-950"><span className="hidden sm:inline">Visit public site</span><ArrowUpRight size={16} /></Link>
        </header>
        <div key={location.pathname} className="page-route-enter min-h-[calc(100vh-68px)]"><Outlet /></div>
      </div>

      {menuOpen && (
        <div className="mobile-drawer-enter fixed inset-0 z-[70] bg-[#f5f7fb] lg:hidden" role="dialog" aria-modal="true" aria-labelledby="mobile-dashboard-menu-title">
          <div className="flex h-[100dvh] flex-col bg-[#f5f7fb]">
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
              <div className="flex items-center gap-3"><span className="dashboard-brand-mark flex h-10 w-10 items-center justify-center rounded-xl text-white"><Building2 size={20} /></span><div><p className="font-display text-sm font-extrabold text-slate-950">SmartSpace</p><p id="mobile-dashboard-menu-title" className="text-xs text-slate-500">{config.heading}</p></div></div>
              <button ref={closeButtonRef} type="button" onClick={closeMenu} aria-label="Close dashboard menu" className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"><X size={20} /></button>
            </div>
            <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-5 py-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-base font-bold text-blue-800">{user?.name?.trim()?.charAt(0)?.toUpperCase() || "S"}</span>
              <span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-900">{user?.name || "SmartSpace member"}</span><span className="block truncate text-xs text-slate-500">{user?.email || ""}</span></span>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4">
              <p className="mb-3 px-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">All features</p>
              <DashboardNavigation items={config.items} onNavigate={closeMenu} compact />
            </div>
            <div className="grid grid-cols-2 gap-3 border-t border-slate-200 bg-white px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <Link to="/" onClick={closeMenu} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700"><ArrowUpRight size={16} /> Public website</Link>
              <button type="button" onClick={handleLogout} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-rose-50 text-sm font-semibold text-rose-700"><LogOut size={16} /> Sign out</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardLayout;
