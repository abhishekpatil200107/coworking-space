import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Building2,
  Compass,
  House,
  Info,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Search,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const publicLinks = [
  { label: "Home", to: "/", icon: House },
  { label: "Explore spaces", to: "/spaces", icon: Search },
  { label: "About SmartSpace", to: "/#about", icon: Info },
  { label: "Contact", to: "/#contact", icon: Mail },
];

function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const closeButtonRef = useRef(null);
  const menuButtonRef = useRef(null);
  const { user, isAuthenticated, logout } = useAuth();

  const dashboardPath = user?.role === "ADMIN" ? "/admin" : user?.role === "SPACE_OWNER" ? "/owner" : "/dashboard";
  const dashboardLabel = user?.role === "ADMIN" ? "Admin dashboard" : user?.role === "SPACE_OWNER" ? "Owner dashboard" : "My dashboard";
  const closeMenu = () => setMobileMenuOpen(false);
  const isLinkActive = (to, routeActive) => {
    if (to === "/") return location.pathname === "/" && !location.hash;
    if (to.startsWith("/#")) return location.pathname === "/" && location.hash === to.slice(1);
    return routeActive;
  };

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    const menuButton = menuButtonRef.current;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    const onKeyDown = (event) => { if (event.key === "Escape") closeMenu(); };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      menuButton?.focus();
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const closeOnHistoryNavigation = () => closeMenu();
    window.addEventListener("popstate", closeOnHistoryNavigation);
    return () => window.removeEventListener("popstate", closeOnHistoryNavigation);
  }, []);

  const handleLogout = () => {
    closeMenu();
    logout();
  };

  return (
    <header className="site-header sticky top-0 z-50">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" onClick={closeMenu} className="group flex items-center gap-3" aria-label="SmartSpace home">
          <span className="public-brand-mark flex h-10 w-10 items-center justify-center rounded-xl text-white transition duration-300 group-hover:-translate-y-0.5 group-hover:rotate-[-4deg]"><Building2 size={21} /></span>
          <span><span className="block font-display text-lg font-extrabold leading-tight tracking-tight text-slate-950">Smart<span className="text-gradient">Space</span></span><span className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400 sm:block">Work smarter</span></span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 rounded-2xl border border-slate-200/70 bg-white/60 p-1 shadow-xs md:flex">
          {publicLinks.map(({ label, to }) => <NavLink key={to} to={to} className={({ isActive }) => isLinkActive(to, isActive) ? "public-nav-active rounded-xl px-4 py-2 text-sm font-semibold text-blue-800" : "rounded-xl px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-blue-900"}>{label}</NavLink>)}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {!isAuthenticated ? <>
            <Link to="/login" className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">Sign in</Link>
            <Link to="/register" className="public-primary-button group inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white">Create account <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" /></Link>
          </> : <>
            <Link to={dashboardPath} className="public-primary-button inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white"><LayoutDashboard size={16} />{dashboardLabel}</Link>
            <Link to="/notifications" aria-label="Notifications" title="Notifications" className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 hover:text-slate-950"><Bell size={17} /></Link>
            <button type="button" onClick={handleLogout} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-rose-50 hover:text-rose-700">Sign out</button>
          </>}
        </div>

        <button ref={menuButtonRef} type="button" onClick={() => setMobileMenuOpen(true)} aria-label="Open main menu" aria-haspopup="dialog" aria-expanded={mobileMenuOpen} className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:hidden"><Menu size={21} /></button>
      </div>

      {mobileMenuOpen && <div className="mobile-drawer-enter fixed inset-0 z-[70] bg-[#f4f6fa] md:hidden" role="dialog" aria-modal="true" aria-labelledby="mobile-nav-title">
        <div className="flex h-[100dvh] flex-col bg-[#f4f6fa]">
          <div className="flex h-[72px] items-center justify-between border-b border-slate-200 bg-white px-5">
            <Link to="/" onClick={closeMenu} className="flex items-center gap-3"><span className="public-brand-mark flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-md"><Building2 size={20} /></span><span><span className="block text-base font-bold text-slate-950">SmartSpace</span><span id="mobile-nav-title" className="block text-xs text-slate-500">Explore the platform</span></span></Link>
            <button ref={closeButtonRef} type="button" onClick={closeMenu} aria-label="Close main menu" className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"><X size={20} /></button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-5">
            {isAuthenticated && <div className="mb-5 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-base font-bold text-blue-800">{user?.name?.trim()?.charAt(0)?.toUpperCase() || "S"}</span><span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-900">{user?.name || "SmartSpace member"}</span><span className="block truncate text-xs text-slate-500">{user?.email || ""}</span></span></div>}
            <p className="mb-3 px-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Navigate</p>
            <nav aria-label="Mobile main navigation" className="space-y-1.5">
              {publicLinks.map(({ label, to, icon: Icon }) => <NavLink key={to} to={to} onClick={closeMenu} className={({ isActive }) => `group flex min-h-[62px] items-center gap-3 rounded-xl px-3.5 py-3 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${isLinkActive(to, isActive) ? "bg-slate-950 text-white shadow-sm" : "text-slate-700 hover:bg-white"}`}><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10"><Icon size={18} /></span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{label}</span><span className="mt-0.5 block text-xs text-current/65">{to === "/" ? "Return to the landing page" : to === "/spaces" ? "Search available listings" : to === "/#about" ? "How SmartSpace works" : "Get in touch"}</span></span><ArrowUpRight size={15} className="opacity-55" /></NavLink>)}
            </nav>
          </div>

          <div className="border-t border-slate-200 bg-white px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {!isAuthenticated ? <div className="grid grid-cols-2 gap-3"><Link to="/login" onClick={closeMenu} className="flex min-h-12 items-center justify-center rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">Sign in</Link><Link to="/register" onClick={closeMenu} className="public-primary-button flex min-h-12 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white">Create account <ArrowRight size={15} /></Link></div> : <div className="grid grid-cols-2 gap-3"><Link to={dashboardPath} onClick={closeMenu} className="public-primary-button flex min-h-12 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white"><LayoutDashboard size={16} /> Dashboard</Link><Link to="/notifications" onClick={closeMenu} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"><Bell size={16} /> Notifications</Link><button type="button" onClick={handleLogout} className="col-span-2 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-rose-50 text-sm font-semibold text-rose-700"><LogOut size={16} /> Sign out</button></div>}
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[10px] font-medium text-slate-400"><Compass size={12} /> SmartSpace · Work smarter</p>
          </div>
        </div>
      </div>}
    </header>
  );
}

export default Navbar;
