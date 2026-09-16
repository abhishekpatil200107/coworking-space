import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  MapPin,
  Search,
  Sparkles,
  Users,
  Ruler,
  IndianRupee,
} from "lucide-react";
import api from "../../services/api";

const workspaceTypes = [
  {
    value: "",
    label: "Any workspace type",
  },
  {
    value: "HOT_DESK",
    label: "Hot Desk",
  },
  {
    value: "DEDICATED_DESK",
    label: "Dedicated Desk",
  },
  {
    value: "PRIVATE_CABIN",
    label: "Private Cabin",
  },
  {
    value: "MEETING_ROOM",
    label: "Meeting Room",
  },
  {
    value: "VIRTUAL_OFFICE",
    label: "Virtual Office",
  },
];

const amenityOptions = [
  "High-Speed Wi-Fi",
  "Parking",
  "Meeting Room",
  "Cafeteria",
  "Security",
  "Power Backup",
  "24/7 Access",
  "Air Conditioning",
];

const workspaceTypeLabels = {
  HOT_DESK: "Hot Desk",
  DEDICATED_DESK: "Dedicated Desk",
  PRIVATE_CABIN: "Private Cabin",
  MEETING_ROOM: "Meeting Room",
  VIRTUAL_OFFICE: "Virtual Office",
};

function SmartMatching() {
  const [formData, setFormData] = useState({
    city: "",
    teamSize: "",
    maxBudget: "",
    minArea: "",
    workspaceType: "",
    amenities: [],
  });

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  // -----------------------------------------
  // HANDLE INPUT
  // -----------------------------------------

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // -----------------------------------------
  // HANDLE AMENITY
  // -----------------------------------------

  const handleAmenityChange = (amenity) => {
    setFormData((previous) => {
      const alreadySelected =
        previous.amenities.includes(amenity);

      return {
        ...previous,
        amenities: alreadySelected
          ? previous.amenities.filter(
              (item) => item !== amenity
            )
          : [...previous.amenities, amenity],
      };
    });
  };

  // -----------------------------------------
  // FIND MATCHES
  // -----------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");
    setSearched(false);

    try {
      const payload = {
        city: formData.city.trim() || undefined,
        teamSize: formData.teamSize
          ? Number(formData.teamSize)
          : undefined,
        maxBudget: formData.maxBudget
          ? Number(formData.maxBudget)
          : undefined,
        minArea: formData.minArea
          ? Number(formData.minArea)
          : undefined,
        workspaceType:
          formData.workspaceType || undefined,
        amenities: formData.amenities,
      };

      const response = await api.post(
        "/workspaces/smart-match",
        payload
      );

      setMatches(response.data.workspaces || []);
      setSearched(true);
    } catch (err) {
      console.error("Smart matching error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to find matching workspaces. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------
  // RESET
  // -----------------------------------------

  const handleReset = () => {
    setFormData({
      city: "",
      teamSize: "",
      maxBudget: "",
      minArea: "",
      workspaceType: "",
      amenities: [],
    });

    setMatches([]);
    setSearched(false);
    setError("");
  };

  // -----------------------------------------
  // MATCH SCORE STYLE
  // -----------------------------------------

  const getMatchStyle = (score) => {
    if (score >= 90) {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }

    if (score >= 70) {
      return "bg-blue-50 text-blue-700 border-blue-200";
    }

    if (score >= 50) {
      return "bg-amber-50 text-amber-700 border-amber-200";
    }

    return "bg-slate-100 text-slate-700 border-slate-200";
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* =========================================
          PAGE HEADER
      ========================================= */}

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
              <Sparkles className="h-4 w-4" />
              Smart workspace matching
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Find a workspace that matches your needs.
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
              Tell us what you need and SmartSpace will compare
              available workspaces and rank the best matches for
              your team.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================
          MAIN CONTENT
      ========================================= */}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
          {/* =====================================
              PREFERENCES
          ===================================== */}

          <aside>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h2 className="text-lg font-bold text-slate-900">
                  Your requirements
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Add your preferences to get better matches.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                {/* City */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Location
                  </label>

                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="e.g. Pune"
                      className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                </div>

                {/* Team Size */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Team size
                  </label>

                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <input
                      type="number"
                      min="1"
                      name="teamSize"
                      value={formData.teamSize}
                      onChange={handleChange}
                      placeholder="Number of people"
                      className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                </div>

                {/* Budget */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Maximum monthly budget
                  </label>

                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <input
                      type="number"
                      min="0"
                      name="maxBudget"
                      value={formData.maxBudget}
                      onChange={handleChange}
                      placeholder="e.g. 30000"
                      className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                </div>

                {/* Area */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Minimum area
                  </label>

                  <div className="relative">
                    <Ruler className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <input
                      type="number"
                      min="1"
                      name="minArea"
                      value={formData.minArea}
                      onChange={handleChange}
                      placeholder="e.g. 1000 sq.ft"
                      className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                </div>

                {/* Workspace Type */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Workspace type
                  </label>

                  <select
                    name="workspaceType"
                    value={formData.workspaceType}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  >
                    {workspaceTypes.map((type) => (
                      <option
                        key={type.value}
                        value={type.value}
                      >
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Amenities */}

                <div>
                  <label className="mb-3 block text-sm font-semibold text-slate-700">
                    Required amenities
                  </label>

                  <div className="space-y-2">
                    {amenityOptions.map((amenity) => {
                      const selected =
                        formData.amenities.includes(amenity);

                      return (
                        <button
                          key={amenity}
                          type="button"
                          onClick={() =>
                            handleAmenityChange(amenity)
                          }
                          className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                            selected
                              ? "border-blue-200 bg-blue-50 text-blue-700"
                              : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          <span>{amenity}</span>

                          {selected && (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Error */}

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                {/* Buttons */}

                <div className="space-y-2 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Finding matches...
                      </>
                    ) : (
                      <>
                        <Search className="h-4 w-4" />
                        Find My Best Workspace
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full rounded-xl px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                  >
                    Reset preferences
                  </button>
                </div>
              </form>
            </div>
          </aside>

          {/* =====================================
              RESULTS
          ===================================== */}

          <section>
            {!searched && !loading && (
              <div className="flex min-h-[500px] items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <div className="max-w-md">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <Sparkles className="h-8 w-8" />
                  </div>

                  <h2 className="mt-5 text-xl font-bold text-slate-900">
                    Ready to find your perfect workspace?
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Enter your requirements on the left and
                    we'll rank the available workspaces based
                    on how well they match your needs.
                  </p>
                </div>
              </div>
            )}

            {loading && (
              <div className="flex min-h-[500px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
                <div className="text-center">
                  <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

                  <p className="mt-4 text-sm font-medium text-slate-600">
                    Finding the best workspaces for you...
                  </p>
                </div>
              </div>
            )}

            {searched && !loading && (
              <>
                <div className="mb-5 flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      Your Smart Matches
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      {matches.length} workspace
                      {matches.length !== 1 ? "s" : ""} found
                    </p>
                  </div>

                  <div className="hidden rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 sm:block">
                    <Sparkles className="mr-1 inline h-4 w-4" />
                    Ranked for you
                  </div>
                </div>

                {matches.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                    <Building2 className="mx-auto h-10 w-10 text-slate-300" />

                    <h3 className="mt-4 text-lg font-bold text-slate-900">
                      No matching workspaces found
                    </h3>

                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                      Try changing your requirements or
                      removing some filters to discover more
                      workspaces.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {matches.map((workspace, index) => (
                      <article
                        key={workspace._id}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <div className="p-5 sm:p-6">
                          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                            <div className="flex gap-4">
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <Building2 className="h-6 w-6" />
                              </div>

                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  {index === 0 && (
                                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                                      Best Match
                                    </span>
                                  )}

                                  <span className="text-xs font-medium text-slate-400">
                                    #{index + 1}
                                  </span>
                                </div>

                                <h3 className="mt-2 text-lg font-bold text-slate-900">
                                  {workspace.name}
                                </h3>

                                <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                                  <MapPin className="h-4 w-4" />
                                  {workspace.location?.city},{" "}
                                  {workspace.location?.state}
                                </p>
                              </div>
                            </div>

                            <div
                              className={`self-start rounded-xl border px-4 py-2 text-center ${getMatchStyle(
                                workspace.matchScore
                              )}`}
                            >
                              <p className="text-xl font-bold">
                                {workspace.matchScore}%
                              </p>

                              <p className="text-[11px] font-semibold uppercase tracking-wide">
                                Match
                              </p>
                            </div>
                          </div>

                          <p className="mt-5 text-sm leading-6 text-slate-600">
                            {workspace.description}
                          </p>

                          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            <div className="rounded-xl bg-slate-50 p-3">
                              <p className="text-xs text-slate-400">
                                Type
                              </p>

                              <p className="mt-1 text-sm font-semibold text-slate-800">
                                {workspaceTypeLabels[
                                  workspace.workspaceType
                                ] ||
                                  workspace.workspaceType}
                              </p>
                            </div>

                            <div className="rounded-xl bg-slate-50 p-3">
                              <p className="text-xs text-slate-400">
                                Capacity
                              </p>

                              <p className="mt-1 text-sm font-semibold text-slate-800">
                                {workspace.capacity} people
                              </p>
                            </div>

                            <div className="rounded-xl bg-slate-50 p-3">
                              <p className="text-xs text-slate-400">
                                Area
                              </p>

                              <p className="mt-1 text-sm font-semibold text-slate-800">
                                {workspace.area} sq.ft
                              </p>
                            </div>

                            <div className="rounded-xl bg-slate-50 p-3">
                              <p className="text-xs text-slate-400">
                                Monthly
                              </p>

                              <p className="mt-1 text-sm font-semibold text-slate-800">
                                ₹
                                {workspace.pricing?.monthly?.toLocaleString(
                                  "en-IN"
                                )}
                              </p>
                            </div>
                          </div>

                          {workspace.amenities?.length > 0 && (
                            <div className="mt-5">
                              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                                Amenities
                              </p>

                              <div className="flex flex-wrap gap-2">
                                {workspace.amenities.map(
                                  (amenity) => (
                                    <span
                                      key={amenity}
                                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                                        formData.amenities.includes(
                                          amenity
                                        )
                                          ? "bg-blue-50 text-blue-700"
                                          : "bg-slate-100 text-slate-600"
                                      }`}
                                    >
                                      {amenity}
                                    </span>
                                  )
                                )}
                              </div>
                            </div>
                          )}

                          <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-2 text-sm">
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  workspace.availability ===
                                  "AVAILABLE"
                                    ? "bg-emerald-500"
                                    : workspace.availability ===
                                      "LIMITED"
                                    ? "bg-amber-500"
                                    : "bg-red-500"
                                }`}
                              />

                              <span className="font-medium text-slate-600">
                                {workspace.availability ===
                                "AVAILABLE"
                                  ? "Available now"
                                  : workspace.availability ===
                                    "LIMITED"
                                  ? "Limited availability"
                                  : "Currently full"}
                              </span>
                            </div>

                            <Link
                              to={`/spaces/${workspace._id}`}
                              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-600"
                            >
                              View Workspace
                              <ArrowRight className="h-4 w-4" />
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default SmartMatching;