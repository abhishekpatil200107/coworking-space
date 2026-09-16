import {
  ArrowRight,
  Search,
  MapPin,
  Users,
  Building2,
  Zap,
  ShieldCheck,
  Wifi,
  CalendarCheck,
  Star,
  CheckCircle2,
} from "lucide-react";

import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="overflow-hidden">

      {/* =========================================
          HERO SECTION
      ========================================= */}
      <section className="relative bg-white">
        {/* Decorative background */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-100/60 blur-3xl" />
          <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-indigo-100/50 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24 lg:pt-24">

          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">

            {/* LEFT CONTENT */}
            <div className="max-w-2xl">

              {/* Badge */}
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-700">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white">
                  <Zap size={12} />
                </span>

                Smart workspace discovery
              </div>

              {/* Heading */}
              <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Find the perfect
                <span className="block text-blue-600">
                  workspace for your team.
                </span>
              </h1>

              {/* Description */}
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
                Discover flexible co-working spaces that match your team size,
                area, budget, location, and workspace needs—all in one place.
              </p>

              {/* CTA */}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">

                <Link
                  to="/spaces"
                  className="group inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl"
                >
                  Explore Spaces

                  <ArrowRight
                    size={17}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  to="/register"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition duration-200 hover:border-slate-300 hover:bg-slate-50"
                >
                  Get Started
                </Link>

              </div>

              {/* Trust indicators */}
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-500">

                <div className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-emerald-500" />
                  Verified spaces
                </div>

                <div className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-emerald-500" />
                  Real-time availability
                </div>

              </div>
            </div>

            {/* RIGHT SEARCH CARD */}
            <div className="relative mx-auto w-full max-w-xl lg:ml-auto">

              {/* Glow */}
              <div className="absolute -inset-4 rounded-3xl bg-blue-100/40 blur-2xl" />

              <div className="relative rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-900/10 sm:p-7">

                {/* Card heading */}
                <div className="mb-6">
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Search size={21} />
                  </div>

                  <h2 className="text-xl font-bold text-slate-900">
                    Find your workspace
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Tell us what you're looking for.
                  </p>
                </div>

                {/* Location */}
                <div className="mb-4">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Location
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 transition focus-within:border-blue-400 focus-within:bg-white">
                    <MapPin size={19} className="text-slate-400" />

                    <input
                      type="text"
                      placeholder="e.g. Pune, Mumbai"
                      className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* Team Size */}
                <div className="mb-4">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Team size
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 transition focus-within:border-blue-400 focus-within:bg-white">
                    <Users size={19} className="text-slate-400" />

                    <input
                      type="number"
                      min="1"
                      placeholder="How many people?"
                      className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* Workspace Type */}
                <div className="mb-6">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Workspace type
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5">
                    <Building2 size={19} className="text-slate-400" />

                    <select className="w-full bg-transparent text-sm text-slate-600">
                      <option value="">Select workspace type</option>
                      <option value="hot-desk">Hot Desk</option>
                      <option value="dedicated-desk">
                        Dedicated Desk
                      </option>
                      <option value="private-cabin">
                        Private Cabin
                      </option>
                      <option value="meeting-room">
                        Meeting Room
                      </option>
                    </select>
                  </div>
                </div>

                {/* Search button */}
                <Link
                  to="/spaces"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white transition duration-200 hover:bg-slate-800"
                >
                  <Search size={17} />
                  Search Spaces
                </Link>

                {/* Bottom info */}
                <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400">
                  <ShieldCheck size={14} />
                  Find verified and available workspaces
                </div>

              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          STATS
      ========================================= */}
      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-slate-200 sm:grid-cols-4">

          <div className="px-5 py-7 text-center">
            <p className="text-2xl font-bold text-slate-900">500+</p>
            <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
              Workspaces
            </p>
          </div>

          <div className="px-5 py-7 text-center">
            <p className="text-2xl font-bold text-slate-900">20+</p>
            <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
              Locations
            </p>
          </div>

          <div className="border-t border-slate-200 px-5 py-7 text-center sm:border-t-0">
            <p className="text-2xl font-bold text-slate-900">5,000+</p>
            <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
              Happy Members
            </p>
          </div>

          <div className="border-t border-slate-200 px-5 py-7 text-center sm:border-t-0">
            <p className="text-2xl font-bold text-slate-900">4.8/5</p>
            <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
              Average Rating
            </p>
          </div>

        </div>
      </section>

      {/* =========================================
          FEATURES
      ========================================= */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* Section heading */}
          <div className="mx-auto max-w-2xl text-center">

            <span className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              Why SmartSpace
            </span>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Everything you need to find the right space
            </h2>

            <p className="mt-4 text-base leading-7 text-slate-600">
              Search smarter, compare spaces easily, and make confident
              workspace decisions.
            </p>

          </div>

          {/* Feature cards */}
          <div className="mt-12 grid gap-6 md:grid-cols-3">

            {/* Smart Search */}
            <div className="group rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-900/5">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                <Search size={22} />
              </div>

              <h3 className="mt-6 text-lg font-bold text-slate-900">
                Smart Search
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                Filter spaces by location, team size, area, budget,
                workspace type, and amenities.
              </p>

            </div>

            {/* Smart Matching */}
            <div className="group rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-900/5">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                <Zap size={22} />
              </div>

              <h3 className="mt-6 text-lg font-bold text-slate-900">
                Smart Matching
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                Get workspace recommendations based on your requirements
                and expectations.
              </p>

            </div>

            {/* Real-Time Availability */}
            <div className="group rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-900/5">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white">
                <CalendarCheck size={22} />
              </div>

              <h3 className="mt-6 text-lg font-bold text-slate-900">
                Real-Time Availability
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                Check current workspace availability and reduce unnecessary
                calls and coordination.
              </p>

            </div>

          </div>
        </div>
      </section>

      {/* =========================================
          HOW IT WORKS
      ========================================= */}
      <section className="bg-slate-50 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <div className="grid items-center gap-12 lg:grid-cols-2">

            {/* Left */}
            <div>

              <span className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                Simple process
              </span>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Find your ideal workspace in three steps
              </h2>

              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
                SmartSpace makes workspace discovery simple, transparent,
                and convenient.
              </p>

              <div className="mt-8 space-y-6">

                <div className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                    1
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Tell us what you need
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Choose your location, team size, budget, area,
                      workspace type, and amenities.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                    2
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Compare matching spaces
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Explore suitable spaces with transparent pricing,
                      capacity, amenities, and availability.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                    3
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Book or send an inquiry
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Request your preferred workspace and communicate
                      directly with the space provider.
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Right visual card */}
            <div className="relative">

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">

                <div className="flex items-center justify-between border-b border-slate-100 pb-5">

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Recommended
                    </p>

                    <h3 className="mt-1 text-lg font-bold text-slate-900">
                      Workspace matches
                    </h3>
                  </div>

                  <div className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-600">
                    94% Match
                  </div>

                </div>

                {/* Workspace preview */}
                <div className="mt-5 rounded-2xl border border-slate-200 p-4">

                  <div className="flex gap-4">

                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                      <Building2 size={28} className="text-slate-400" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="truncate font-bold text-slate-900">
                          Premium Private Cabin
                        </h4>
                      </div>

                      <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                        <MapPin size={13} />
                        Pune, Maharashtra
                      </div>

                      <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Users size={13} />
                          8 people
                        </span>

                        <span className="flex items-center gap-1">
                          <Star
                            size={13}
                            className="fill-current text-amber-400"
                          />
                          4.9
                        </span>
                      </div>
                    </div>

                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">

                    <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                      <Wifi
                        size={15}
                        className="mx-auto text-blue-600"
                      />
                      <p className="mt-1 text-[11px] font-medium text-slate-500">
                        Wi-Fi
                      </p>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                      <Building2
                        size={15}
                        className="mx-auto text-blue-600"
                      />
                      <p className="mt-1 text-[11px] font-medium text-slate-500">
                        Meeting Room
                      </p>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                      <ShieldCheck
                        size={15}
                        className="mx-auto text-blue-600"
                      />
                      <p className="mt-1 text-[11px] font-medium text-slate-500">
                        Security
                      </p>
                    </div>

                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">

                    <div>
                      <span className="text-lg font-bold text-slate-900">
                        ₹30,000
                      </span>

                      <span className="text-xs text-slate-500">
                        /month
                      </span>
                    </div>

                    <span className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-600">
                      Available
                    </span>

                  </div>

                </div>

                {/* Mini recommendations */}
                <div className="mt-4 grid grid-cols-2 gap-3">

                  <div className="rounded-xl bg-blue-50 p-4">
                    <p className="text-xs font-medium text-blue-600">
                      Your requirements
                    </p>

                    <p className="mt-1 text-sm font-bold text-slate-900">
                      8 people · ₹30K
                    </p>
                  </div>

                  <div className="rounded-xl bg-emerald-50 p-4">
                    <p className="text-xs font-medium text-emerald-600">
                      Availability
                    </p>

                    <p className="mt-1 text-sm font-bold text-slate-900">
                      Available now
                    </p>
                  </div>

                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================
          FINAL CTA
      ========================================= */}
      <section className="bg-slate-900 py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white">
            <Building2 size={27} />
          </div>

          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ready to find your next workspace?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-400">
            Discover spaces that fit your team, budget, location, and
            expectations.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">

            <Link
              to="/spaces"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              Explore Spaces
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <Link
              to="/register"
              className="inline-flex items-center justify-center rounded-xl border border-slate-700 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Create an Account
            </Link>

          </div>

        </div>
      </section>

    </div>
  );
}

export default Home;