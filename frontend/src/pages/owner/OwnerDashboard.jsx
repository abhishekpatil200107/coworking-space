import {
  Building2,
  CalendarCheck,
  Clock,
  IndianRupee,
  Plus,
  MessageSquare,
  ArrowRight,
  TrendingUp,
  Users,
  CheckCircle2,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function OwnerDashboard() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">

      {/* =========================================
          HEADER
      ========================================= */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

          <p className="text-sm font-semibold text-blue-600">
            Space Owner Dashboard
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Welcome back, {user?.name || "Space Owner"} 👋
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your workspaces, bookings, availability, and inquiries.
          </p>

        </div>
      </section>

      {/* =========================================
          MAIN
      ========================================= */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* =========================================
            STATISTICS
        ========================================= */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {/* Total Spaces */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex items-start justify-between">

              <div>
                <p className="text-sm font-medium text-slate-500">
                  My Spaces
                </p>

                <p className="mt-2 text-3xl font-bold text-slate-900">
                  6
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Building2 size={21} />
              </div>

            </div>

            <div className="mt-4 flex items-center gap-1 text-xs font-medium text-emerald-600">
              <TrendingUp size={14} />
              2 added this month
            </div>

          </div>

          {/* Bookings */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex items-start justify-between">

              <div>
                <p className="text-sm font-medium text-slate-500">
                  Active Bookings
                </p>

                <p className="mt-2 text-3xl font-bold text-slate-900">
                  24
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CalendarCheck size={21} />
              </div>

            </div>

            <div className="mt-4 text-xs font-medium text-emerald-600">
              18% higher than last month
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
                  8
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

          {/* Revenue */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex items-start justify-between">

              <div>
                <p className="text-sm font-medium text-slate-500">
                  Monthly Revenue
                </p>

                <p className="mt-2 flex items-center text-3xl font-bold text-slate-900">
                  <IndianRupee size={25} />
                  1.84L
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <TrendingUp size={21} />
              </div>

            </div>

            <div className="mt-4 text-xs font-medium text-emerald-600">
              12% growth this month
            </div>

          </div>

        </div>

        {/* =========================================
            QUICK ACTIONS
        ========================================= */}
        <section className="mt-8">

          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-900">
              Quick Actions
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage your workspace operations quickly.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {/* Add Space */}
            <Link
              to="/owner/spaces/new"
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                <Plus size={21} />
              </div>

              <h3 className="mt-5 font-bold text-slate-900">
                Add New Space
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Create a new workspace listing.
              </p>

              <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-blue-600">
                Add Space
                <ArrowRight
                  size={15}
                  className="transition-transform group-hover:translate-x-1"
                />
              </div>
            </Link>

            {/* Manage Spaces */}
            <Link
              to="/owner/spaces"
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                <Building2 size={21} />
              </div>

              <h3 className="mt-5 font-bold text-slate-900">
                Manage Spaces
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Edit and manage your workspace listings.
              </p>

              <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-blue-600">
                View Spaces
                <ArrowRight
                  size={15}
                  className="transition-transform group-hover:translate-x-1"
                />
              </div>
            </Link>

            {/* Bookings */}
            <Link
              to="/owner/bookings"
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                <CalendarCheck size={21} />
              </div>

              <h2 className="mt-5 font-bold text-slate-900">
                Booking Requests
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Review and manage booking requests from your customers.
              </p>

              <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-blue-600">
                View Requests
                <ArrowRight
                  size={15}
                  className="transition-transform group-hover:translate-x-1"
                />
              </div>
            </Link>

            {/* Inquiries */}
            <Link
              to="/owner/inquiries"
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 transition group-hover:bg-rose-600 group-hover:text-white">
                <MessageSquare size={21} />
              </div>

              <h3 className="mt-5 font-bold text-slate-900">
                Inquiries
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Manage questions and communication from users.
              </p>

              <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-blue-600">
                View Inquiries
                <ArrowRight
                  size={15}
                  className="transition-transform group-hover:translate-x-1"
                />
              </div>
            </Link>

          </div>

        </section>

        {/* =========================================
            RECENT BOOKING REQUESTS
        ========================================= */}
        <div className="mt-8 grid gap-6 lg:grid-cols-3">

          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">

              <div>
                <h2 className="font-bold text-slate-900">
                  Recent Booking Requests
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Latest requests from workspace users
                </p>
              </div>

              <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-600">
                8 Pending
              </span>

            </div>

            <div className="divide-y divide-slate-100">

              {/* Request 1 */}
              <div className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600">
                    RS
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Rahul Sharma
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Urban Hive Coworking · 8 people
                    </p>
                  </div>

                </div>

                <div className="flex items-center gap-2">

                  <button
                    type="button"
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    Decline
                  </button>

                  <button
                    type="button"
                    className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    Accept
                  </button>

                </div>

              </div>

              {/* Request 2 */}
              <div className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-600">
                    SK
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Sneha Kulkarni
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Focus Point Workspace · 4 people
                    </p>
                  </div>

                </div>

                <div className="flex items-center gap-2">

                  <button
                    type="button"
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    Decline
                  </button>

                  <button
                    type="button"
                    className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    Accept
                  </button>

                </div>

              </div>

              {/* Request 3 */}
              <div className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-600">
                    AP
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Amit Patil
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      TechPark Workspace · 10 people
                    </p>
                  </div>

                </div>

                <div className="flex items-center gap-2">

                  <button
                    type="button"
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    Decline
                  </button>

                  <button
                    type="button"
                    className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    Accept
                  </button>

                </div>

              </div>

            </div>

          </section>

          {/* =========================================
              SPACE STATUS
          ========================================= */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h2 className="font-bold text-slate-900">
              Space Availability
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Current workspace status
            </p>

            <div className="mt-6 space-y-4">

              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">

                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Urban Hive
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Baner, Pune
                  </p>
                </div>

                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                  <CheckCircle2 size={15} />
                  Available
                </span>

              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">

                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    WorkNest Hub
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Viman Nagar, Pune
                  </p>
                </div>

                <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-600">
                  <Clock size={15} />
                  Limited
                </span>

              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">

                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    TechPark
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Hinjewadi, Pune
                  </p>
                </div>

                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                  <CheckCircle2 size={15} />
                  Available
                </span>

              </div>

            </div>

          </section>

        </div>

        {/* =========================================
            INFORMATION NOTE
        ========================================= */}
        <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 p-5">

          <div className="flex gap-3">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Building2 size={18} />
            </div>

            <div>
              <h3 className="text-sm font-bold text-blue-900">
                SmartSpace Owner Tools
              </h3>

              <p className="mt-1 text-sm leading-6 text-blue-700">
                This dashboard currently displays sample data. We will
                connect spaces, bookings, availability, inquiries, and
                revenue to MongoDB as we build the backend modules.
              </p>
            </div>

          </div>

        </div>

      </main>
    </div>
  );
}

export default OwnerDashboard;