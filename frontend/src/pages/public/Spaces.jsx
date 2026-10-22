import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  Search,
  MapPin,
  Users,
  Maximize,
  Star,
  SlidersHorizontal,
  X,
  Wifi,
  Car,
  Coffee,
  ShieldCheck,
  Zap,
  Building2,
  ChevronDown,
  Heart,
  LoaderCircle,
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const amenityIcons = {
  "Wi-Fi": Wifi,
  "High-Speed Wi-Fi": Wifi,
  "Meeting Room": Building2,
  Parking: Car,
  Cafeteria: Coffee,
  Security: ShieldCheck,
  "Power Backup": Zap,
  "24/7 Access": ShieldCheck,
  "Air Conditioning": Building2,
};

const workspaceTypeLabels = {
  HOT_DESK: "Hot Desk",
  DEDICATED_DESK: "Dedicated Desk",
  PRIVATE_CABIN: "Private Cabin",
  MEETING_ROOM: "Meeting Room",
  VIRTUAL_OFFICE: "Virtual Office",
};

const availabilityLabels = {
  AVAILABLE: "Available now",
  LIMITED: "Limited availability",
  FULL: "Currently full",
};

const getWorkspaceImage = (images) =>
  images?.find((image) => typeof image === "string" && image.trim()) || "/images/workspace-hero.webp";

const transformWorkspace = (workspace) => {
  const locationParts = [
    workspace.location?.city,
    workspace.location?.state,
  ].filter(Boolean);

  return {
    id: workspace._id,

    name: workspace.name,

    location:
      locationParts.length > 0
        ? locationParts.join(", ")
        : workspace.location?.address || "Location unavailable",

    address: workspace.location?.address || "",

    type:
      workspaceTypeLabels[workspace.workspaceType] ||
      workspace.workspaceType,

    workspaceType: workspace.workspaceType,

    capacity: workspace.capacity,

    area: workspace.area,

    price: workspace.pricing?.monthly || 0,

    rating: 0,

    reviews: 0,

    image: getWorkspaceImage(workspace.images),

    amenities: workspace.amenities || [],

    availability:
      workspace.availability || "AVAILABLE",

    verificationStatus:
      workspace.verificationStatus,
  };
};

function Spaces() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [workspaces, setWorkspaces] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // =========================================
  // SEARCH & FILTER STATES
  // =========================================

  const [search, setSearch] = useState(() => new URLSearchParams(location.search).get("search") || "");

  const [city, setCity] = useState(() => new URLSearchParams(location.search).get("city") || "");

  const [workspaceType, setWorkspaceType] = useState(() => new URLSearchParams(location.search).get("workspaceType") || "");

  const [minCapacity, setMinCapacity] = useState(() => new URLSearchParams(location.search).get("minCapacity") || "");

  const [maxBudget, setMaxBudget] = useState(() => new URLSearchParams(location.search).get("maxPrice") || "");

  const [minArea, setMinArea] = useState(() => new URLSearchParams(location.search).get("minArea") || "");

  const [maxArea, setMaxArea] = useState(() => new URLSearchParams(location.search).get("maxArea") || "");

  const [availability, setAvailability] = useState(() => new URLSearchParams(location.search).get("availability") || "");

  const [selectedAmenities, setSelectedAmenities] =
    useState(() => new URLSearchParams(location.search).get("amenities")?.split(",").filter(Boolean) || []);

  const [showFilters, setShowFilters] =
    useState(false);

  const [favorites, setFavorites] = useState([]);
  const [favoriteBusy, setFavoriteBusy] = useState({});
  const [compareIds, setCompareIds] = useState([]);

  // =========================================
  // AVAILABLE AMENITIES
  // =========================================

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

  // =========================================
  // FETCH WORKSPACES
  // =========================================

  useEffect(() => {
    const fetchWorkspaces = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {};

        if (search.trim()) {
          params.search = search.trim();
        }

        if (city.trim()) {
          params.city = city.trim();
        }

        if (workspaceType) {
          params.workspaceType = workspaceType;
        }

        if (minCapacity) {
          params.minCapacity = minCapacity;
        }

        if (maxBudget) {
          params.maxPrice = maxBudget;
        }

        if (minArea) {
          params.minArea = minArea;
        }

        if (maxArea) {
          params.maxArea = maxArea;
        }

        if (availability) {
          params.availability = availability;
        }

        if (selectedAmenities.length > 0) {
          params.amenities =
            selectedAmenities.join(",");
        }

        const response = await api.get(
          "/workspaces",
          {
            params,
          }
        );

        const backendWorkspaces =
          response.data?.workspaces || [];

        const formattedWorkspaces =
          backendWorkspaces.map(
            transformWorkspace
          );

        setWorkspaces(formattedWorkspaces);
        setCompareIds((current) => current.filter((id) => formattedWorkspaces.some((workspace) => workspace.id === id)));
      } catch (error) {
        console.error(
          "Failed to fetch workspaces:",
          error
        );

        setError(
          error.response?.data?.message ||
            "Unable to load workspaces. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchWorkspaces();
  }, [
    search,
    city,
    workspaceType,
    minCapacity,
    maxBudget,
    minArea,
    maxArea,
    availability,
    selectedAmenities,
  ]);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "USER") return undefined;
    let active = true;
    api.get("/users/favorites").then((response) => {
      if (active) setFavorites((response.data?.favorites || []).map((workspace) => String(workspace._id)));
    }).catch(() => {});
    return () => { active = false; };
  }, [isAuthenticated, user?.role]);

  const visibleFavorites = user?.role === "USER" ? favorites : [];

  const toggleFavorite = async (id) => {
    if (!isAuthenticated) {
      toast("Sign in to save favorite workspaces.");
      navigate("/login", { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    if (user?.role !== "USER") {
      toast.error("Favorites are available for user accounts.");
      return;
    }
    if (favoriteBusy[id]) return;
    setFavoriteBusy((current) => ({ ...current, [id]: true }));
    const isSaved = favorites.includes(String(id));
    try {
      const response = isSaved
        ? await api.delete(`/users/favorites/${id}`)
        : await api.put(`/users/favorites/${id}`);
      setFavorites((response.data?.favoriteIds || []).map(String));
      toast.success(isSaved ? "Removed from favorites." : "Saved to favorites.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update favorites.");
    } finally {
      setFavoriteBusy((current) => ({ ...current, [id]: false }));
    }
  };

  const toggleCompare = (id) => {
    setCompareIds((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : current.length < 3 ? [...current, id] : current);
  };

  // =========================================
  // AMENITY SELECTION
  // =========================================

  const toggleAmenity = (amenity) => {
    setSelectedAmenities((current) =>
      current.includes(amenity)
        ? current.filter(
            (item) => item !== amenity
          )
        : [...current, amenity]
    );
  };

  // =========================================
  // CLEAR FILTERS
  // =========================================

  const clearFilters = () => {
    setSearch("");
    setCity("");
    setWorkspaceType("");
    setMinCapacity("");
    setMaxBudget("");
    setMinArea("");
    setMaxArea("");
    setAvailability("");
    setSelectedAmenities([]);
  };

  // =========================================
  // ACTIVE FILTER COUNT
  // =========================================

  const activeFilterCount = [
    city,
    workspaceType,
    minCapacity,
    maxBudget,
    minArea,
    maxArea,
    availability,
    ...selectedAmenities,
  ].filter(Boolean).length;

  // =========================================
  // RESULTS
  // =========================================

  const filteredWorkspaces = useMemo(
    () => workspaces,
    [workspaces]
  );
  const compareWorkspaces = useMemo(
    () => filteredWorkspaces.filter((workspace) => compareIds.includes(workspace.id)),
    [compareIds, filteredWorkspaces]
  );

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="min-h-screen bg-slate-50">

      {/* =========================================
          PAGE HEADER
      ========================================= */}

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

          <div className="max-w-2xl">

            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600">
              <Building2 size={14} />
              Flexible workspaces
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Explore workspaces
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              Discover workspaces that match your
              team size, budget, location, and
              working style.
            </p>

          </div>

        </div>
      </section>

      {/* =========================================
          SEARCH & FILTER BAR
      ========================================= */}

      <section className="sticky top-[72px] z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">

        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">

          <div className="flex flex-col gap-3 lg:flex-row">

            {/* Search */}

            <div className="relative flex-1">

              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search by workspace or location..."
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
              />

            </div>

            {/* Filter button */}

            <button
              type="button"
              onClick={() =>
                setShowFilters(!showFilters)
              }
              className={`flex h-12 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold transition ${
                showFilters ||
                activeFilterCount > 0
                  ? "border-blue-200 bg-blue-50 text-blue-600"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >

              <SlidersHorizontal size={18} />

              Filters

              {activeFilterCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[11px] text-white">
                  {activeFilterCount}
                </span>
              )}

            </button>

          </div>

          {/* =========================================
              FILTER PANEL
          ========================================= */}

          {showFilters && (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                {/* City */}

                <div>

                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Location
                  </label>

                  <div className="relative">

                    <MapPin
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="text"
                      value={city}
                      onChange={(event) =>
                        setCity(
                          event.target.value
                        )
                      }
                      placeholder="e.g. Pune"
                      className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
                    />

                  </div>

                </div>

                {/* Workspace Type */}

                <div>

                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Workspace type
                  </label>

                  <div className="relative">

                    <select
                      value={workspaceType}
                      onChange={(event) =>
                        setWorkspaceType(
                          event.target.value
                        )
                      }
                      className="h-11 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-9 text-sm text-slate-700 focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
                    >

                      <option value="">
                        All types
                      </option>

                      <option value="HOT_DESK">
                        Hot Desk
                      </option>

                      <option value="DEDICATED_DESK">
                        Dedicated Desk
                      </option>

                      <option value="PRIVATE_CABIN">
                        Private Cabin
                      </option>

                      <option value="MEETING_ROOM">
                        Meeting Room
                      </option>

                      <option value="VIRTUAL_OFFICE">
                        Virtual Office
                      </option>

                    </select>

                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                  </div>

                </div>

                {/* Minimum Capacity */}

                <div>

                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Minimum team size
                  </label>

                  <div className="relative">

                    <Users
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="number"
                      min="1"
                      value={minCapacity}
                      onChange={(event) =>
                        setMinCapacity(
                          event.target.value
                        )
                      }
                      placeholder="People"
                      className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
                    />

                  </div>

                </div>

                {/* Maximum Budget */}

                <div>

                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Maximum budget
                  </label>

                  <div className="relative">

                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                      ₹
                    </span>

                    <input
                      type="number"
                      min="0"
                      value={maxBudget}
                      onChange={(event) =>
                        setMaxBudget(
                          event.target.value
                        )
                      }
                      placeholder="Per month"
                      className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-sm focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
                    />

                  </div>

                </div>

                {/* Minimum Area */}

                <div>

                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Minimum area
                  </label>

                  <div className="relative">

                    <Maximize
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="number"
                      min="1"
                      value={minArea}
                      onChange={(event) =>
                        setMinArea(
                          event.target.value
                        )
                      }
                      placeholder="sq.ft"
                      className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
                    />

                  </div>

                </div>

                {/* Maximum Area */}

                <div>

                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Maximum area
                  </label>

                  <div className="relative">

                    <Maximize
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="number"
                      min="1"
                      value={maxArea}
                      onChange={(event) =>
                        setMaxArea(
                          event.target.value
                        )
                      }
                      placeholder="sq.ft"
                      className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
                    />

                  </div>

                </div>

                {/* Availability */}

                <div>

                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Availability
                  </label>

                  <div className="relative">

                    <select
                      value={availability}
                      onChange={(event) =>
                        setAvailability(
                          event.target.value
                        )
                      }
                      className="h-11 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-9 text-sm text-slate-700 focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
                    >

                      <option value="">
                        Any availability
                      </option>

                      <option value="AVAILABLE">
                        Available now
                      </option>

                      <option value="LIMITED">
                        Limited availability
                      </option>

                      <option value="FULL">
                        Currently full
                      </option>

                    </select>

                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                  </div>

                </div>

                {/* Clear Filters */}

                <div className="flex items-end">

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                  >
                    <X size={16} />
                    Clear Filters
                  </button>

                </div>

              </div>

              {/* =========================================
                  AMENITIES
              ========================================= */}

              <div className="mt-5 border-t border-slate-200 pt-5">

                <label className="mb-3 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Amenities
                </label>

                <div className="flex flex-wrap gap-2">

                  {amenityOptions.map(
                    (amenity) => {
                      const selected =
                        selectedAmenities.includes(
                          amenity
                        );

                      const Icon =
                        amenityIcons[
                          amenity
                        ] || ShieldCheck;

                      return (
                        <button
                          key={amenity}
                          type="button"
                          onClick={() =>
                            toggleAmenity(
                              amenity
                            )
                          }
                          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                            selected
                              ? "border-blue-200 bg-blue-600 text-white"
                              : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                          }`}
                        >

                          <Icon size={14} />

                          {amenity}

                        </button>
                      );
                    }
                  )}

                </div>

              </div>

            </div>
          )}

        </div>

      </section>

      {/* =========================================
          RESULTS
      ========================================= */}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Loading */}

        {loading && (
          <div className="flex min-h-[400px] items-center justify-center">

            <div className="text-center">

              <LoaderCircle
                size={38}
                className="mx-auto animate-spin text-blue-600"
              />

              <p className="mt-4 text-sm font-medium text-slate-600">
                Finding workspaces that match
                your preferences...
              </p>

            </div>

          </div>
        )}

        {/* Error */}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-500">
              <X size={24} />
            </div>

            <h2 className="mt-5 text-lg font-bold text-slate-900">
              Unable to load workspaces
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              {error}
            </p>

            <button
              type="button"
              onClick={() =>
                window.location.reload()
              }
              className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Try Again
            </button>

          </div>
        )}

        {/* Results */}

        {!loading && !error && (
          <>

            {/* Result Header */}

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

              <div>

                <p className="text-sm font-semibold text-slate-900">
                  {filteredWorkspaces.length}{" "}
                  workspaces found
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Showing spaces matching your
                  current preferences
                </p>

              </div>

              <button
                type="button"
                className="flex items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 sm:self-auto"
              >
                Recommended
                <ChevronDown size={15} />
              </button>

            </div>

            {compareIds.length > 0 && (
              <section className="mb-6 overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm" aria-label="Workspace comparison">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                  <div><h2 className="font-bold text-slate-900">Compare workspaces</h2><p className="mt-1 text-xs text-slate-500">Choose up to three listings to compare side by side.</p></div>
                  <button type="button" onClick={() => setCompareIds([])} className="text-sm font-semibold text-slate-500 hover:text-red-600">Clear comparison</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left text-sm">
                    <thead><tr><th className="w-36 bg-slate-50 px-4 py-3 text-xs uppercase text-slate-500">Details</th>{compareWorkspaces.map((workspace) => <th key={workspace.id} className="min-w-48 border-l border-slate-100 px-4 py-3"><div className="font-semibold text-slate-900">{workspace.name}</div><Link to={`/spaces/${workspace.id}`} className="mt-1 inline-block text-xs text-blue-600 hover:underline">View listing</Link></th>)}</tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {[["Location", (item) => item.location], ["Workspace type", (item) => item.type], ["Monthly price", (item) => `₹${item.price.toLocaleString("en-IN")}`], ["Capacity", (item) => `${item.capacity} people`], ["Area", (item) => `${item.area} sq.ft`], ["Availability", (item) => availabilityLabels[item.availability] || "Unknown"], ["Amenities", (item) => item.amenities.length ? item.amenities.join(", ") : "Not specified"]].map(([label, getValue]) => <tr key={label}><th className="bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600">{label}</th>{compareWorkspaces.map((workspace) => <td key={workspace.id} className="border-l border-slate-100 px-4 py-3 text-slate-700">{getValue(workspace)}</td>)}</tr>)}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Workspace Grid */}

            {filteredWorkspaces.length > 0 ? (

              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

                {filteredWorkspaces.map(
                  (workspace) => (

                    <article
                      key={workspace.id}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl hover:shadow-slate-900/5"
                    >

                      {/* Image */}

                      <div className="relative h-56 overflow-hidden">

                        <img
                          src={workspace.image}
                          alt={workspace.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/images/workspace-hero.webp"; }}
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent" />

                        {/* Type */}

                        <div className="absolute left-4 top-4 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur">
                          {workspace.type}
                        </div>

                        {/* Favorite */}

                        <button
                          type="button"
                          disabled={Boolean(favoriteBusy[workspace.id])}
                          onClick={() =>
                            toggleFavorite(
                              workspace.id
                            )
                          }
                          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-sm backdrop-blur transition hover:scale-105"
                          aria-label={visibleFavorites.includes(String(workspace.id)) ? "Remove workspace from favorites" : "Add workspace to favorites"}
                        >

                          <Heart
                            size={17}
                            className={
                              visibleFavorites.includes(
                                workspace.id
                              )
                                ? "fill-red-500 text-red-500"
                                : ""
                            }
                          />

                        </button>

                        {/* Availability */}

                        <div
                          className={`absolute bottom-4 left-4 flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold text-white ${
                            workspace.availability ===
                            "AVAILABLE"
                              ? "bg-emerald-500"
                              : workspace.availability ===
                                "LIMITED"
                              ? "bg-amber-500"
                              : "bg-slate-600"
                          }`}
                        >

                          <span className="h-1.5 w-1.5 rounded-full bg-white" />

                          {availabilityLabels[
                            workspace.availability
                          ] ||
                            "Availability unknown"}

                        </div>

                      </div>

                      {/* Card Body */}

                      <div className="flex flex-1 flex-col p-5">

                        {/* Name + Rating */}

                        <div className="flex items-start justify-between gap-4">

                          <div className="min-w-0">

                            <h2 className="truncate text-lg font-bold text-slate-900">
                              {workspace.name}
                            </h2>

                            <div className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500">

                              <MapPin size={15} />

                              <span>
                                {workspace.location}
                              </span>

                            </div>

                          </div>

                          {/* Rating */}

                          {workspace.rating > 0 ? (
                            <div className="flex shrink-0 items-center gap-1 rounded-lg bg-amber-50 px-2 py-1.5">

                              <Star
                                size={14}
                                className="fill-amber-400 text-amber-400"
                              />

                              <span className="text-xs font-bold text-slate-700">
                                {workspace.rating}
                              </span>

                            </div>
                          ) : (
                            <div className="shrink-0 rounded-lg bg-slate-50 px-2 py-1.5 text-[11px] font-medium text-slate-500">
                              New
                            </div>
                          )}

                        </div>

                        {/* Address */}

                        {workspace.address && (
                          <p className="mt-1 truncate text-xs text-slate-400">
                            {workspace.address}
                          </p>
                        )}

                        {/* Workspace Details */}

                        <div className="mt-5 grid grid-cols-2 gap-3">

                          <div className="rounded-xl bg-slate-50 p-3">

                            <div className="flex items-center gap-2 text-slate-500">

                              <Users size={15} />

                              <span className="text-xs">
                                Capacity
                              </span>

                            </div>

                            <p className="mt-1 text-sm font-bold text-slate-900">
                              {workspace.capacity}{" "}
                              people
                            </p>

                          </div>

                          <div className="rounded-xl bg-slate-50 p-3">

                            <div className="flex items-center gap-2 text-slate-500">

                              <Maximize size={15} />

                              <span className="text-xs">
                                Area
                              </span>

                            </div>

                            <p className="mt-1 text-sm font-bold text-slate-900">
                              {workspace.area}{" "}
                              sq.ft
                            </p>

                          </div>

                        </div>

                        {/* Amenities */}

                        <div className="mt-4 flex flex-wrap gap-2">

                          {workspace.amenities
                            .slice(0, 4)
                            .map((amenity) => {

                              const Icon =
                                amenityIcons[
                                  amenity
                                ] ||
                                ShieldCheck;

                              return (
                                <span
                                  key={amenity}
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1.5 text-[11px] font-medium text-blue-700"
                                >

                                  <Icon size={12} />

                                  {amenity}

                                </span>
                              );
                            })}

                        </div>

                        {/* Price + CTA */}

                        <div className="mt-auto border-t border-slate-100 pt-5">
                          <div className="mb-3 flex items-end justify-between gap-3">
                            <div className="whitespace-nowrap">
                              <span className="text-xl font-bold text-slate-900">₹{workspace.price.toLocaleString("en-IN")}</span>
                              <span className="ml-1 text-xs text-slate-500">/month</span>
                            </div>
                            <Link
                              to={`/spaces/${workspace.id}`}
                              className="inline-flex shrink-0 items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-600"
                            >
                              View Details
                            </Link>
                          </div>
                        </div>

                        <button
                          type="button"
                          aria-pressed={compareIds.includes(workspace.id)}
                          disabled={!compareIds.includes(workspace.id) && compareIds.length >= 3}
                          onClick={() => toggleCompare(workspace.id)}
                          className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {compareIds.includes(workspace.id) ? "Remove from comparison" : compareIds.length >= 3 ? "Comparison full (3 max)" : "Add to compare"}
                        </button>

                      </div>

                    </article>

                  )
                )}

              </div>

            ) : (

              /* Empty State */

              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Search size={24} />
                </div>

                <h2 className="mt-5 text-lg font-bold text-slate-900">
                  No workspaces found
                </h2>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Try changing your search or
                  removing some filters to find
                  more suitable workspaces.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Clear all filters
                </button>

              </div>

            )}

          </>
        )}

      </main>

    </div>
  );
}

export default Spaces;
