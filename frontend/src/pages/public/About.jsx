import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Lightbulb,
  Search,
  Users,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

function About() {
  const benefits = [
    {
      icon: Search,
      title: "Easy Discovery",
      description:
        "Find workspaces based on your team size, location, budget, workspace type, and preferred amenities.",
    },
    {
      icon: Zap,
      title: "Smart Matching",
      description:
        "Get workspace recommendations that match your requirements and expectations.",
    },
    {
      icon: Building2,
      title: "Transparent Information",
      description:
        "Compare capacity, area, pricing, amenities, and availability before making a decision.",
    },
    {
      icon: Users,
      title: "Better Collaboration",
      description:
        "Connect users and workspace managers through inquiries, booking requests, and communication.",
    },
  ];

  const userTypes = [
    {
      title: "Freelancers",
      description:
        "Discover comfortable and affordable workspaces that fit your daily working needs.",
    },
    {
      title: "Startups & Teams",
      description:
        "Find spaces that provide the right capacity, area, amenities, and budget for your team.",
    },
    {
      title: "Enterprises",
      description:
        "Evaluate professional workspaces suitable for larger teams and business requirements.",
    },
    {
      title: "Space Owners",
      description:
        "Showcase your workspace, manage availability, handle bookings, and improve space utilization.",
    },
  ];

  const features = [
    "Search by location and workspace type",
    "Filter by team size and area",
    "Compare pricing and amenities",
    "View real-time availability",
    "Send inquiries to space managers",
    "Manage bookings from one platform",
  ];

  return (
    <div className="min-h-screen bg-slate-50">

      {/* =================================================
          HERO
      ================================================= */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600">
              <Building2 size={16} />
              About SmartSpace
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              A smarter way to find your{" "}
              <span className="text-blue-600">perfect workspace.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              SmartSpace brings workspace discovery, smart matching,
              availability, and booking together in one simple platform.
            </p>

          </div>
        </div>
      </section>

      {/* =================================================
          INTRODUCTION
      ================================================= */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">

          {/* Left Content */}
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-600">
              What is SmartSpace?
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Making workspace discovery simple and intelligent.
            </h2>

            <p className="mt-5 text-base leading-7 text-slate-600">
              Finding the right co-working space can be difficult when you
              need to consider team size, area, budget, location, amenities,
              and availability at the same time.
            </p>

            <p className="mt-4 text-base leading-7 text-slate-600">
              SmartSpace is designed to solve this problem by giving users a
              centralized platform where they can discover, compare, evaluate,
              and book workspaces according to their actual requirements.
            </p>

            <p className="mt-4 text-base leading-7 text-slate-600">
              Instead of checking multiple platforms or manually contacting
              workspace providers, users can manage the entire discovery and
              booking process from one place.
            </p>
          </div>

          {/* Right Visual */}
          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80"
                alt="Modern co-working workspace"
                className="h-[360px] w-full object-cover sm:h-[420px]"
              />
            </div>

            <div className="absolute -bottom-6 left-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:left-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Smart Workspace
              </p>

              <p className="mt-1 text-lg font-bold text-slate-900">
                Built around your needs
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* =================================================
          PROBLEM
      ================================================= */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-600">
              The Problem
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Finding a workspace should not be complicated.
            </h2>

            <p className="mt-5 text-base leading-7 text-slate-600">
              Users often have to compare multiple factors before selecting
              a workspace. SmartSpace brings these factors together into one
              streamlined experience.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Users size={21} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                Team Size
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Find spaces that can comfortably accommodate your team without
                wasting capacity.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Building2 size={21} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                Space Requirements
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Compare workspace area and types according to the way your
                team works.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Search size={21} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                Too Many Choices
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Smart filtering helps reduce the time spent searching through
                unsuitable workspace options.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* =================================================
          MISSION
      ================================================= */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm">
            <Lightbulb size={26} />
          </div>

          <p className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-blue-600">
            Our Mission
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Helping people work better by finding spaces that fit better.
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-slate-600">
            Our mission is to make workspace discovery more transparent,
            convenient, and personalized. SmartSpace aims to connect people
            with spaces that match their practical requirements while helping
            workspace providers manage and utilize their spaces more
            effectively.
          </p>

        </div>
      </section>

      {/* =================================================
          BENEFITS
      ================================================= */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-600">
              Why SmartSpace?
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Everything you need to choose the right workspace.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon size={21} />
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-slate-900">
                    {benefit.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* =================================================
          HOW IT WORKS
      ================================================= */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-600">
              How SmartSpace Works
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              From requirements to workspace in three simple steps.
            </h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">

            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-lg font-bold text-white">
                01
              </div>

              <h3 className="mt-5 text-xl font-bold text-slate-900">
                Tell us what you need
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                Enter your location, team size, area requirements, budget,
                workspace type, and preferred amenities.
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-lg font-bold text-white">
                02
              </div>

              <h3 className="mt-5 text-xl font-bold text-slate-900">
                Explore smart matches
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                Browse suitable workspaces and compare their features,
                pricing, ratings, and availability.
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-lg font-bold text-white">
                03
              </div>

              <h3 className="mt-5 text-xl font-bold text-slate-900">
                Book with confidence
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                Send an inquiry or booking request and manage your workspace
                journey from your dashboard.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* =================================================
          USER TYPES
      ================================================= */}
      <section className="bg-slate-900 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-400">
              Built For Everyone
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              A workspace platform for modern teams and professionals.
            </h2>

            <p className="mt-5 text-base leading-7 text-slate-400">
              Whether you are working independently, building a startup,
              managing an enterprise team, or operating a workspace,
              SmartSpace is designed around your needs.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {userTypes.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-700 bg-slate-800/70 p-6"
              >
                <h3 className="text-lg font-bold text-white">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* =================================================
          PLATFORM FEATURES
      ================================================= */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">

          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-600">
              One Platform
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Everything organized in one place.
            </h2>

            <p className="mt-5 text-base leading-7 text-slate-600">
              SmartSpace reduces the complexity of workspace discovery by
              bringing important information and actions together.
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {features.map((feature) => (
                <div
                  key={feature}
                  className="flex items-start gap-3"
                >
                  <CheckCircle2
                    size={19}
                    className="mt-0.5 shrink-0 text-blue-600"
                  />

                  <span className="text-sm font-medium text-slate-700">
                    {feature}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
            <div className="rounded-2xl bg-white p-6 shadow-sm">

              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Smart Match
                  </p>

                  <h3 className="mt-1 text-lg font-bold text-slate-900">
                    Premium Private Cabin
                  </h3>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-600">
                  94%
                </div>
              </div>

              <div className="mt-5 space-y-4">

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Team capacity
                  </span>

                  <span className="text-sm font-semibold text-slate-900">
                    10 persons
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Area
                  </span>

                  <span className="text-sm font-semibold text-slate-900">
                    650 sq.ft
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Availability
                  </span>

                  <span className="text-sm font-semibold text-emerald-600">
                    Available
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-sm text-slate-500">
                    Monthly price
                  </span>

                  <span className="text-lg font-bold text-slate-900">
                    ₹30,000
                  </span>
                </div>

              </div>
            </div>
          </div>

        </div>
      </section>

      {/* =================================================
          CTA
      ================================================= */}
      <section className="bg-blue-600 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">

          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ready to find your ideal workspace?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-blue-100">
            Explore spaces that match your requirements and take the next
            step toward a smarter way of working.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">

            <Link
              to="/spaces"
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-600 shadow-sm transition duration-200 hover:bg-blue-50 sm:w-auto"
            >
              Explore Spaces

              <ArrowRight
                size={17}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>

            <Link
              to="/register"
              className="w-full rounded-xl border border-blue-400 px-6 py-3.5 text-sm font-bold text-white transition duration-200 hover:bg-blue-700 sm:w-auto"
            >
              Get Started
            </Link>

          </div>
        </div>
      </section>

    </div>
  );
}

export default About;