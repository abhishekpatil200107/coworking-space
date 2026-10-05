import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Menu,
  X,
  Building2,
  ArrowRight,
  LogOut,
  LayoutDashboard,
  Sparkles,
  Bell,
  Users,
  Heart,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { user, isAuthenticated, logout } = useAuth();

  const navItems = [
    {
      name: "Home",
      path: "/",
    },
    {
      name: "Explore Spaces",
      path: "/spaces",
    },
    {
      name: "About",
      path: "/about",
    },
    {
      name: "Contact",
      path: "/contact",
    },
  ];

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  // =========================================
  // GET DASHBOARD PATH BASED ON ROLE
  // =========================================
  const getDashboardPath = () => {
    if (user?.role === "ADMIN") {
      return "/admin";
    }

    if (user?.role === "SPACE_OWNER") {
      return "/owner";
    }

    return "/dashboard";
  };

  // =========================================
  // GET DASHBOARD LABEL BASED ON ROLE
  // =========================================
  const getDashboardLabel = () => {
    if (user?.role === "ADMIN") {
      return "Admin Dashboard";
    }

    if (user?.role === "SPACE_OWNER") {
      return "Owner Dashboard";
    }

    return "Dashboard";
  };

  // =========================================
  // HANDLE LOGOUT
  // =========================================
  const handleLogout = () => {
    logout();
    closeMobileMenu();
  };

  // =========================================
  // CHECK NORMAL USER
  // =========================================
  const isNormalUser = user?.role === "USER";

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* =========================================
            LOGO
        ========================================= */}
        <Link
          to="/"
          onClick={closeMobileMenu}
          className="group flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm transition duration-200 group-hover:bg-blue-700 group-hover:shadow-md">
            <Building2 size={21} strokeWidth={2.2} />
          </div>

          <div className="flex flex-col">
            <span className="text-lg font-bold leading-tight tracking-tight text-slate-900">
              SmartSpace
            </span>

            <span className="hidden text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400 sm:block">
              Work smarter
            </span>
          </div>
        </Link>

        {/* =========================================
            DESKTOP NAVIGATION
        ========================================= */}
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-600 hover:bg-slate-50 hover:text-blue-600"
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}

          {/* Smart Matching - USER ONLY */}
          {isAuthenticated && isNormalUser && (
            <NavLink
              to="/dashboard/smart-matching"
              className={({ isActive }) =>
                `flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-blue-50 text-blue-600"
                    : "text-blue-600 hover:bg-blue-50"
                }`
              }
            >
              <Sparkles size={15} />
              Smart Matching
            </NavLink>
          )}
          {isAuthenticated && isNormalUser && (
            <NavLink to="/dashboard/teams" aria-label="Similar Teams" title="Similar Teams" className={({ isActive }) => `flex h-10 w-10 items-center justify-center rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${isActive ? "bg-violet-50 text-violet-700" : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"}`}>
              <Users size={19} />
            </NavLink>
          )}
          {isAuthenticated && isNormalUser && <NavLink to="/dashboard/favorites" aria-label="Favorites" title="Favorites" className={({ isActive }) => `flex h-10 w-10 items-center justify-center rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${isActive ? "bg-rose-50 text-rose-700" : "text-slate-600 hover:bg-rose-50 hover:text-rose-700"}`}><Heart size={19} /></NavLink>}
        </nav>

        {/* =========================================
            DESKTOP AUTH / USER ACTIONS
        ========================================= */}
        <div className="hidden items-center gap-2 md:flex">

          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-700 transition duration-200 hover:bg-slate-100 hover:text-slate-900"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="group flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-blue-700 hover:shadow-md"
              >
                Get Started

                <ArrowRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            </>
          ) : (
            <>
              {/* Dashboard */}
              <Link
                to={getDashboardPath()}
                className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-700 transition duration-200 hover:bg-slate-100 hover:text-blue-600"
              >
                <LayoutDashboard size={17} />

                {getDashboardLabel()}
              </Link>

              {/* User Name */}
              <span className="hidden max-w-[140px] truncate px-2 text-sm font-medium text-slate-500 lg:block">
                {user?.name}
              </span>

              <Link
                to="/notifications"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 transition duration-200 hover:bg-slate-100 hover:text-blue-600"
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell size={17} />
              </Link>

              {/* Logout */}
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition duration-200 hover:bg-red-50"
              >
                <LogOut size={17} />

                Logout
              </button>
            </>
          )}
        </div>

        {/* =========================================
            MOBILE MENU BUTTON
        ========================================= */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100 md:hidden"
          aria-label={
            mobileMenuOpen
              ? "Close navigation menu"
              : "Open navigation menu"
          }
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? (
            <X size={23} />
          ) : (
            <Menu size={23} />
          )}
        </button>
      </div>

      {/* =========================================
          MOBILE NAVIGATION
      ========================================= */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">

            {/* Navigation Links */}
            <nav className="flex flex-col gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    `rounded-lg px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-blue-50 text-blue-600"
                        : "text-slate-600 hover:bg-slate-50 hover:text-blue-600"
                    }`
                  }
                >
                  {item.name}
                </NavLink>
              ))}

              {/* Smart Matching - USER ONLY */}
              {isAuthenticated && isNormalUser && (
                <NavLink
                  to="/dashboard/smart-matching"
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                      isActive
                        ? "bg-blue-50 text-blue-600"
                        : "text-blue-600 hover:bg-blue-50"
                    }`
                  }
                >
                  <Sparkles size={17} />
                  Smart Matching
                </NavLink>
              )}
              {isAuthenticated && isNormalUser && (
                <NavLink to="/dashboard/teams" onClick={closeMobileMenu} aria-label="Similar Teams" title="Similar Teams" className={({ isActive }) => `flex h-11 w-11 items-center justify-center rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${isActive ? "bg-violet-50 text-violet-700" : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"}`}>
                  <Users size={19} />
                </NavLink>
              )}
              {isAuthenticated && isNormalUser && <NavLink to="/dashboard/favorites" onClick={closeMobileMenu} aria-label="Favorites" title="Favorites" className={({ isActive }) => `flex h-11 w-11 items-center justify-center rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${isActive ? "bg-rose-50 text-rose-700" : "text-slate-600 hover:bg-rose-50 hover:text-rose-700"}`}><Heart size={19} /></NavLink>}
            </nav>

            {/* =========================================
                MOBILE AUTH
            ========================================= */}
            <div className="mt-4 border-t border-slate-100 pt-4">

              {!isAuthenticated ? (
                <div className="flex flex-col gap-2">

                  <Link
                    to="/login"
                    onClick={closeMobileMenu}
                    className="rounded-lg px-4 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMobileMenu}
                    className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Get Started

                    <ArrowRight size={16} />
                  </Link>

                </div>
              ) : (
                <div className="flex flex-col gap-2">

                  {/* User Information */}
                  <div className="rounded-xl bg-slate-50 px-4 py-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Signed in as
                    </p>

                    <p className="mt-1 truncate text-sm font-semibold text-slate-800">
                      {user?.name}
                    </p>

                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {user?.email}
                    </p>
                  </div>

                  {/* Dashboard */}
                  <Link
                    to={getDashboardPath()}
                    onClick={closeMobileMenu}
                    className="flex items-center justify-center gap-2 rounded-lg bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-100"
                  >
                    <LayoutDashboard size={17} />

                    {getDashboardLabel()}
                  </Link>

                  {/* Smart Matching - USER ONLY */}
                  {isNormalUser && (
                    <Link
                      to="/dashboard/smart-matching"
                      onClick={closeMobileMenu}
                      className="flex items-center justify-center gap-2 rounded-lg border border-blue-200 bg-white px-4 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
                    >
                      <Sparkles size={17} />

                      Smart Matching
                    </Link>
                  )}

                  <Link
                    to="/notifications"
                    onClick={closeMobileMenu}
                    className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    aria-label="Notifications"
                    title="Notifications"
                  >
                    <Bell size={17} />
                    Notifications
                  </Link>

                  {/* Logout */}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut size={17} />

                    Logout
                  </button>

                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;