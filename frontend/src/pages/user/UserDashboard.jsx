import {
  CalendarCheck,
  Search,
  Heart,
  MessageSquare,
  Users,
  MapPin,
  ArrowRight,
  Building2,
  Sparkles,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function UserDashboard() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div>
            <p className="text-sm font-semibold text-blue-600">
              User Dashboard
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back, {user?.name || "User"} 👋
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Find, compare, and manage your co-working spaces from one place.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Quick Actions */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Explore Spaces */}
          <Link
            to="/spaces"
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
              <Search size={21} />
            </div>

            <h2 className="mt-5 font-bold text-slate-900">
              Explore Spaces
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Discover workspaces that match your requirements.
            </p>

            <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-blue-600">
              Explore
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-1"
              />
            </div>
          </Link>

          {/* My Bookings */}
          <Link
            to="/dashboard/bookings"
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white">
              <CalendarCheck size={21} />
            </div>

            <h2 className="mt-5 font-bold text-slate-900">
              My Bookings
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              View and manage your workspace bookings.
            </p>

            <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-emerald-600">
              View Bookings
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-1"
              />
            </div>
          </Link>

          {/* Favorites */}
          <Link to="/dashboard/favorites" className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-rose-200 hover:shadow-lg">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
              <Heart size={21} />
            </div>

            <h2 className="mt-5 font-bold text-slate-900">
              Favorites
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Keep track of workspaces you are interested in.
            </p>

            <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-rose-600">View Favorites <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></div>
          </Link>

          {/* My Inquiries */}
          <Link
            to="/dashboard/inquiries"
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <MessageSquare size={21} />
            </div>

            <h2 className="mt-5 font-bold text-slate-900">
              My Inquiries
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Track your workspace inquiries and conversations.
            </p>

            <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-indigo-600">
              View Inquiries
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-1"
              />
            </div>
          </Link>

          {/* Manager Meetings */}
          <Link
            to="/dashboard/meetings"
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600 transition group-hover:bg-violet-600 group-hover:text-white">
              <Users size={21} />
            </div>
            <h2 className="mt-5 font-bold text-slate-900">Manager Meetings</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Share your team expectations with workspace owners.
            </p>
            <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-violet-600">
              Request a Meeting
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        </div>

        {/* Profile / Smart Matching Section */}
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Profile */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                <Building2 size={25} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  {user?.name || "User"}
                </h2>

                <p className="text-sm text-slate-500">
                  {user?.email || "No email"}
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <MapPin size={16} />
                <span>Workspace preferences</span>
              </div>

              <p className="mt-2 text-sm text-slate-400">
                Set your preferences to receive better workspace matches.
              </p>
            </div>
          </div>

          {/* Smart Matching */}
          <div className="relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6 shadow-sm lg:col-span-2">
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-blue-100/50 blur-2xl" />

            <div className="relative">
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <Sparkles size={19} />
                </div>

                <p className="text-sm font-semibold text-blue-600">
                  Smart Matching
                </p>
              </div>

              <h2 className="mt-4 text-xl font-bold text-slate-900">
                Find a workspace that fits your needs
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                Tell SmartSpace about your team size, budget, location,
                workspace type, and preferred amenities to get personalized
                workspace matches.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/dashboard/smart-matching"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md"
                >
                  Try Smart Matching
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  to="/spaces"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:text-blue-600"
                >
                  Explore Spaces
                </Link>
                <Link
                  to="/dashboard/teams"
                  className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-5 py-3 text-sm font-semibold text-violet-700 transition hover:bg-violet-50"
                >
                  Find Similar Teams
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default UserDashboard;