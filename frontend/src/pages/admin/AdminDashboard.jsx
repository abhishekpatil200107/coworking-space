import {
  Users,
  Building2,
  CalendarCheck,
  MessageSquare,
  TrendingUp,
  UserCheck,
  Clock,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function AdminDashboard() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">

      {/* =================================
          HEADER
      ================================= */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

          <p className="text-sm font-semibold text-blue-600">
            Admin Dashboard
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Welcome back, {user?.name || "Admin"} 👋
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage users, workspaces, bookings, and platform activity.
          </p>

        </div>
      </section>

      {/* =================================
          MAIN CONTENT
      ================================= */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* =================================
            STATISTICS
        ================================= */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {/* Users */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Users
                </p>

                <p className="mt-2 text-3xl font-bold text-slate-900">
                  1,248
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Users size={21} />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-1 text-xs font-medium text-emerald-600">
              <TrendingUp size={14} />
              12% this month
            </div>
          </div>

          {/* Workspaces */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Workspaces
                </p>

                <p className="mt-2 text-3xl font-bold text-slate-900">
                  186
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Building2 size={21} />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-1 text-xs font-medium text-emerald-600">
              <TrendingUp size={14} />
              8 new this month
            </div>
          </div>

          {/* Bookings */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Bookings
                </p>

                <p className="mt-2 text-3xl font-bold text-slate-900">
                  324
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CalendarCheck size={21} />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-1 text-xs font-medium text-emerald-600">
              <TrendingUp size={14} />
              18% this month
            </div>
          </div>

          {/* Pending */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Pending Requests
                </p>

                <p className="mt-2 text-3xl font-bold text-slate-900">
                  24
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Clock size={21} />
              </div>
            </div>

            <div className="mt-4 text-xs font-medium text-amber-600">
              Requires attention
            </div>
          </div>

        </div>

        {/* =================================
            MANAGEMENT CARDS
        ================================= */}
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">

          {/* Users */}
          <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
              <UserCheck size={21} />
            </div>

            <h2 className="mt-5 font-bold text-slate-900">
              Manage Users
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              View and manage registered SmartSpace users.
            </p>

            <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-blue-600">
              Manage
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-1"
              />
            </div>

          </div>

          {/* Workspaces */}
          <Link
            to="/admin/workspaces"
            className="group block rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
              <Building2 size={21} />
            </div>

            <h2 className="mt-5 font-bold text-slate-900">
              Manage Workspaces
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Review and manage workspace listings.
            </p>

            <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-blue-600">
              Manage
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-1"
              />
            </div>
          </Link>

          {/* Bookings */}
          <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white">
              <CalendarCheck size={21} />
            </div>

            <h2 className="mt-5 font-bold text-slate-900">
              Manage Bookings
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Monitor workspace bookings and requests.
            </p>

            <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-blue-600">
              Manage
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-1"
              />
            </div>

          </div>

          {/* Inquiries */}
          <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 transition group-hover:bg-rose-600 group-hover:text-white">
              <MessageSquare size={21} />
            </div>

            <h2 className="mt-5 font-bold text-slate-900">
              Inquiries
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Review user inquiries and provider communication.
            </p>

            <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-blue-600">
              Manage
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-1"
              />
            </div>

          </div>

        </div>

        {/* =================================
            RECENT ACTIVITY
        ================================= */}
        <div className="mt-8 grid gap-6 lg:grid-cols-3">

          {/* Recent Users */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">

              <div>
                <h2 className="font-bold text-slate-900">
                  Recent Users
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Recently registered users
                </p>
              </div>

              <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600">
                1,248 total
              </span>

            </div>

            <div className="divide-y divide-slate-100">

              <div className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600">
                    RS
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Rahul Sharma
                    </p>

                    <p className="text-xs text-slate-500">
                      User
                    </p>
                  </div>
                </div>

                <span className="text-xs text-slate-400">
                  Today
                </span>
              </div>

              <div className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-600">
                    AP
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Amit Patil
                    </p>

                    <p className="text-xs text-slate-500">
                      Space Owner
                    </p>
                  </div>
                </div>

                <span className="text-xs text-slate-400">
                  Yesterday
                </span>
              </div>

              <div className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-600">
                    SK
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Sneha Kulkarni
                    </p>

                    <p className="text-xs text-slate-500">
                      User
                    </p>
                  </div>
                </div>

                <span className="text-xs text-slate-400">
                  2 days ago
                </span>
              </div>

            </div>

          </div>

          {/* Platform Status */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h2 className="font-bold text-slate-900">
              Platform Status
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              SmartSpace system overview
            </p>

            <div className="mt-6 space-y-5">

              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">
                  Platform
                </span>

                <span className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Operational
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">
                  Database
                </span>

                <span className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Connected
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">
                  Availability
                </span>

                <span className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Real-time
                </span>
              </div>

            </div>

            <div className="mt-6 rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">
                This dashboard currently uses sample statistics.
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-400">
                We will connect these values to MongoDB when the admin APIs
                are implemented.
              </p>
            </div>

          </div>

        </div>

      </main>
    </div>
  );
}

export default AdminDashboard;