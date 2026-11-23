import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  ArrowLeft,
  MapPin,
  Users,
  Maximize,
  Star,
  Wifi,
  Car,
  Coffee,
  ShieldCheck,
  Zap,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Heart,
  LoaderCircle,
  X,
  Send,
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import WorkspaceReviews from "../../components/common/WorkspaceReviews";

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

const getWorkspaceImage = (images) =>
  images?.find((image) => typeof image === "string" && image.trim()) || "/images/workspace-hero.webp";

/*
=========================================================
LOCAL DATE HELPER
=========================================================
Uses the user's local date instead of UTC.
This avoids date mismatches around midnight.
*/
const getLocalDateString = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const bookingDayCodes = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

const getBookingDateKey = (dateString) => dateString;

const getUnavailableBookingDate = (schedule, startDate, endDate, bookedRanges = []) => {
  if (!schedule) return "";
  const collision = bookedRanges.find((booking) => startDate < booking.endDate.slice(0, 10) && endDate > booking.startDate.slice(0, 10));
  if (collision) return `These dates overlap a ${collision.status.toLowerCase()} booking (${collision.startDate.slice(0, 10)} to ${collision.endDate.slice(0, 10)}).`;
  const blocked = new Map(
    (schedule.blockedDates || []).map((item) => [item.date.slice(0, 10), item.reason])
  );
  const weekly = new Map((schedule.weekly || []).map((item) => [item.day, item]));
  const cursor = new Date(`${startDate}T12:00:00`);
  const lastDate = new Date(`${endDate}T12:00:00`);

  while (cursor <= lastDate) {
    const key = getBookingDateKey(cursor.toISOString().slice(0, 10));
    const day = weekly.get(bookingDayCodes[cursor.getDay()]);
    if (blocked.has(key)) return `This workspace is unavailable on ${key}${blocked.get(key) ? ` (${blocked.get(key)})` : ""}.`;
    if (day && day.isOpen === false) return `This workspace is closed on ${key}.`;
    cursor.setDate(cursor.getDate() + 1);
  }
  return "";
};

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

    capacity: workspace.capacity,

    area: workspace.area,

    price: workspace.pricing?.monthly || 0,

    rating: 0,

    reviews: 0,

    image: getWorkspaceImage(workspace.images),

    amenities: workspace.amenities || [],

    availability:
      workspace.availability || "AVAILABLE",

    description:
      workspace.description ||
      "A professional workspace designed to provide a comfortable and productive environment.",

    verificationStatus:
      workspace.verificationStatus,
  };
};

function SpaceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const { user, isAuthenticated } = useAuth();

  const [workspace, setWorkspace] = useState(null);

  const [availabilitySchedule, setAvailabilitySchedule] = useState(null);
  const [bookedRanges, setBookedRanges] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [favorite, setFavorite] = useState(false);
  const [favoriteSaving, setFavoriteSaving] = useState(false);

  // =====================================================
  // BOOKING STATE
  // =====================================================

  const [showBookingForm, setShowBookingForm] =
    useState(false);

  const [bookingData, setBookingData] = useState({
    startDate: "",
    endDate: "",
    bookingType: "DAILY",
    notes: "",
  });

  const [bookingLoading, setBookingLoading] =
    useState(false);

  const [bookingError, setBookingError] =
    useState("");

  const [bookingSuccess, setBookingSuccess] =
    useState("");

  const [showInquiryForm, setShowInquiryForm] =
    useState(false);

  const [inquiryMessage, setInquiryMessage] =
    useState("");

  const [inquiryLoading, setInquiryLoading] =
    useState(false);

  const [inquiryError, setInquiryError] =
    useState("");

  const [inquirySuccess, setInquirySuccess] =
    useState("");

  /*
  =========================================================
  FETCH WORKSPACE
  =========================================================
  */

  useEffect(() => {
    const fetchWorkspace = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/workspaces/${id}`
        );

        const backendWorkspace = response.data?.workspace || response.data;

        if (!backendWorkspace || !backendWorkspace._id) {
          setError("Workspace not found");
          return;
        }

        setWorkspace(
          transformWorkspace(backendWorkspace)
        );
      } catch (error) {
        console.error(
          "Failed to fetch workspace:",
          error
        );

        setError(
          error.response?.data?.message ||
          "Unable to load workspace details."
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchWorkspace();
    }
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "USER" || !workspace?.id) return undefined;
    let active = true;
    api.get("/users/favorites").then((response) => {
      if (active) setFavorite((response.data?.favorites || []).some((item) => String(item._id) === String(workspace.id)));
    }).catch(() => {});
    return () => { active = false; };
  }, [isAuthenticated, user?.role, workspace?.id]);

  const isWorkspaceFavorite = user?.role === "USER" && favorite;

  const toggleWorkspaceFavorite = async () => {
    if (!isAuthenticated) {
      toast("Sign in to save favorite workspaces.");
      navigate("/login", { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    if (user?.role !== "USER") {
      toast.error("Favorites are available for user accounts.");
      return;
    }
    if (!workspace?.id || favoriteSaving) return;
    setFavoriteSaving(true);
    try {
      if (favorite) {
        await api.delete(`/users/favorites/${workspace.id}`);
        setFavorite(false);
        toast.success("Removed from favorites.");
      } else {
        await api.put(`/users/favorites/${workspace.id}`);
        setFavorite(true);
        toast.success("Saved to favorites.");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update favorites.");
    } finally {
      setFavoriteSaving(false);
    }
  };

  useEffect(() => {
    let eventSource = null;

    const fetchAvailability = async () => {
      if (!workspace?.id) return;
      try {
        const response = await api.get(`/availability/${workspace.id}`);
        setAvailabilitySchedule(response.data?.schedule || null);
        setBookedRanges(response.data?.bookedRanges || []);
      } catch (availabilityError) {
        console.error("Failed to fetch workspace availability:", availabilityError);
      }
    };

    if (!workspace?.id) return undefined;
    fetchAvailability();

    try {
      const apiBase = import.meta.env.VITE_API_URL || "/api";
      if (typeof window !== "undefined" && "EventSource" in window) {
        eventSource = new EventSource(`${apiBase}/availability/${workspace.id}/events`);
        eventSource.addEventListener("availability:update", () => {
          fetchAvailability();
        });
        eventSource.onerror = () => {
          eventSource?.close();
        };
      }
    } catch {
      // Fallback to polling
    }

    const refreshTimer = window.setInterval(fetchAvailability, 30000);
    return () => {
      window.clearInterval(refreshTimer);
      if (eventSource) {
        eventSource.close();
      }
    };
  }, [workspace?.id]);

  /*
  =========================================================
  LOADING STATE
  =========================================================
  */

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <LoaderCircle
            size={40}
            className="mx-auto animate-spin text-blue-600"
          />

          <p className="mt-4 text-sm font-medium text-slate-600">
            Loading workspace details...
          </p>
        </div>
      </div>
    );
  }

  /*
  =========================================================
  ERROR / NOT FOUND
  =========================================================
  */

  if (error || !workspace) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-20">
        <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Building2 size={25} />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            Workspace not found
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {error ||
              "The workspace you're looking for doesn't exist or may have been removed."}
          </p>

          <Link
            to="/spaces"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <ArrowLeft size={16} />
            Back to Spaces
          </Link>
        </div>
      </div>
    );
  }

  /*
  =========================================================
  BOOKING HANDLERS
  =========================================================
  */

  const handleBookingChange = (event) => {
    const { name, value } = event.target;

    setBookingData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setBookingError("");
    setBookingSuccess("");
  };

  const handleBookWorkspace = () => {
    setBookingError("");
    setBookingSuccess("");

    if (!isAuthenticated) {
      navigate("/login", {
        state: {
          from: `/spaces/${workspace.id}`,
        },
      });

      return;
    }

    if (user?.role !== "USER") {
      setBookingError(
        "Only workspace users can create bookings."
      );

      return;
    }

    if (!isAvailable) {
      setBookingError(
        "This workspace is not currently available for booking."
      );

      return;
    }

    setShowBookingForm(true);
  };

  const handleBookingSubmit = async (event) => {
    event.preventDefault();

    setBookingError("");
    setBookingSuccess("");

    const today = getLocalDateString();

    if (
      !bookingData.startDate ||
      !bookingData.endDate
    ) {
      setBookingError(
        "Please select both start and end dates."
      );

      return;
    }

    if (bookingData.startDate < today) {
      setBookingError(
        "Start date cannot be earlier than today."
      );

      return;
    }

    if (bookingData.endDate <= bookingData.startDate) {
      setBookingError(
        "End date must be after the start date."
      );

      return;
    }

    if (!isAvailable) {
      setBookingError(
        "This workspace is currently not available for booking."
      );

      return;
    }

    const unavailableDate = getUnavailableBookingDate(
      availabilitySchedule,
      bookingData.startDate,
      bookingData.endDate,
      bookedRanges
    );
    if (unavailableDate) {
      setBookingError(unavailableDate);
      return;
    }

    try {
      setBookingLoading(true);

      const response = await api.post(
        "/bookings",
        {
          workspaceId: workspace.id,
          startDate: bookingData.startDate,
          endDate: bookingData.endDate,
          bookingType: bookingData.bookingType,
          notes: bookingData.notes.trim(),
        }
      );

      setBookingSuccess(
        response.data?.message ||
        "Booking request submitted successfully."
      );

      setBookingData({
        startDate: "",
        endDate: "",
        bookingType: "DAILY",
        notes: "",
      });
    } catch (error) {
      console.error(
        "Booking creation error:",
        error
      );

      setBookingError(
        error.response?.data?.message ||
        "Unable to create booking request."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const handleInquirySubmit = async (event) => {
    event.preventDefault();
    setInquiryError("");
    setInquirySuccess("");

    if (!inquiryMessage.trim()) {
      setInquiryError("Please enter your question.");
      return;
    }

    try {
      setInquiryLoading(true);
      const response = await api.post("/inquiries", {
        workspaceId: workspace.id,
        message: inquiryMessage.trim(),
      });
      setInquirySuccess(response.data?.message || "Inquiry sent successfully.");
      setInquiryMessage("");
    } catch (error) {
      setInquiryError(error.response?.data?.message || "Unable to send inquiry.");
    } finally {
      setInquiryLoading(false);
    }
  };

  /*
  =========================================================
  OTHER VALUES
  =========================================================
  */

  const isAvailable =
    workspace.availability === "AVAILABLE";

  const isLimited =
    workspace.availability === "LIMITED";

  const availabilityText =
    availabilityLabels[
    workspace.availability
    ] || "Availability unknown";

  const today = getLocalDateString();

  /*
  =========================================================
  RENDER
  =========================================================
  */

  return (
    <div className="min-h-screen bg-slate-50">

      {/* =========================================
          TOP
      ========================================= */}

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <Link
          to="/spaces"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to Explore Spaces
        </Link>
      </div>

      {/* =========================================
          IMAGE
      ========================================= */}

      <section className="mx-auto mt-5 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative h-[280px] overflow-hidden rounded-2xl sm:h-[400px] lg:h-[500px]">

          <img
            src={workspace.image}
            alt={workspace.name}
            className="h-full w-full object-cover"
            onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/images/workspace-hero.webp"; }}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/10" />

          {/* Type */}

          <div className="absolute left-5 top-5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur">
            {workspace.type}
          </div>

          {/* Favorite */}

          <button
            type="button"
            onClick={toggleWorkspaceFavorite}
            disabled={favoriteSaving}
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-sm backdrop-blur transition hover:scale-105 hover:text-red-500"
            aria-label={
              isWorkspaceFavorite
                ? "Remove workspace from favorites"
                : "Add workspace to favorites"
            }
            aria-pressed={favorite}
          >
            <Heart
              size={18}
              className={
                isWorkspaceFavorite
                  ? "fill-red-500 text-red-500"
                  : ""
              }
            />
          </button>

          {/* Image information */}

          <div className="absolute bottom-5 left-5 right-5 text-white sm:bottom-7 sm:left-7">

            <div className="flex flex-wrap items-center gap-3">

              {/* Rating */}

              {workspace.rating > 0 ? (
                <div className="flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-sm backdrop-blur-md">
                  <Star
                    size={15}
                    className="fill-amber-400 text-amber-400"
                  />

                  <span className="font-semibold">
                    {workspace.rating}
                  </span>

                  <span className="text-white/70">
                    ({workspace.reviews})
                  </span>
                </div>
              ) : (
                <div className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur-md">
                  New workspace
                </div>
              )}

              {/* Availability */}

              <div
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold backdrop-blur-md ${isAvailable
                  ? "bg-emerald-500/90"
                  : isLimited
                    ? "bg-amber-500/90"
                    : "bg-slate-600/90"
                  }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                {availabilityText}
              </div>
            </div>

            <h1 className="mt-3 text-2xl font-bold sm:text-3xl lg:text-4xl">
              {workspace.name}
            </h1>

            <div className="mt-1.5 flex items-center gap-1.5 text-sm text-white/80">
              <MapPin size={16} />
              {workspace.location}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          CONTENT
      ========================================= */}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">

          {/* =====================================
              LEFT
          ===================================== */}

          <div className="space-y-6">

            {/* Workspace details */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">

              <h2 className="text-xl font-bold text-slate-900">
                Workspace details
              </h2>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">

                <div className="rounded-xl bg-slate-50 p-4">
                  <Users
                    size={19}
                    className="text-blue-600"
                  />

                  <p className="mt-2 text-xs text-slate-500">
                    Capacity
                  </p>

                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {workspace.capacity} people
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <Maximize
                    size={19}
                    className="text-blue-600"
                  />

                  <p className="mt-2 text-xs text-slate-500">
                    Workspace area
                  </p>

                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {workspace.area} sq.ft
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <Building2
                    size={19}
                    className="text-blue-600"
                  />

                  <p className="mt-2 text-xs text-slate-500">
                    Workspace type
                  </p>

                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {workspace.type}
                  </p>
                </div>

              </div>
            </section>

            {/* About */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">

              <h2 className="text-xl font-bold text-slate-900">
                About this workspace
              </h2>

              <p className="mt-4 text-sm leading-7 text-slate-600">
                {workspace.description}
              </p>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                Whether you are a freelancer, startup,
                remote worker, or growing business, this
                workspace provides a professional
                environment designed around productivity
                and flexibility.
              </p>

            </section>

            {/* Amenities */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">

              <h2 className="text-xl font-bold text-slate-900">
                Amenities & facilities
              </h2>

              {workspace.amenities.length > 0 ? (
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">

                  {workspace.amenities.map(
                    (amenity) => {
                      const Icon =
                        amenityIcons[amenity] ||
                        ShieldCheck;

                      return (
                        <div
                          key={amenity}
                          className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                            <Icon size={17} />
                          </div>

                          <span className="text-sm font-medium text-slate-700">
                            {amenity}
                          </span>
                        </div>
                      );
                    }
                  )}

                </div>
              ) : (
                <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                  No amenities have been listed for this workspace yet.
                </p>
              )}

            </section>

            {/* Location */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <MapPin size={20} />
                </div>

                <div>
                  <h2 className="font-bold text-slate-900">
                    Location
                  </h2>

                  <p className="text-xs text-slate-500">
                    Workspace address
                  </p>
                </div>

              </div>

              <div className="mt-5 rounded-xl bg-slate-50 p-4">

                <p className="text-sm font-semibold text-slate-800">
                  {workspace.address}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {workspace.location}
                </p>

              </div>

            </section>

            {/* Availability */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">

              <div className="flex items-center gap-3">

                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${isAvailable
                    ? "bg-emerald-50 text-emerald-600"
                    : isLimited
                      ? "bg-amber-50 text-amber-600"
                      : "bg-slate-100 text-slate-500"
                    }`}
                >
                  <CalendarCheck size={20} />
                </div>

                <div>
                  <h2 className="font-bold text-slate-900">
                    Availability
                  </h2>

                  <p className="text-xs text-slate-500">
                    Current workspace availability
                  </p>
                </div>

              </div>

              <div
                className={`mt-5 flex items-center gap-3 rounded-xl p-4 ${isAvailable
                  ? "bg-emerald-50"
                  : isLimited
                    ? "bg-amber-50"
                    : "bg-slate-100"
                  }`}
              >

                <CheckCircle2
                  size={20}
                  className={
                    isAvailable
                      ? "shrink-0 text-emerald-600"
                      : isLimited
                        ? "shrink-0 text-amber-600"
                        : "shrink-0 text-slate-500"
                  }
                />

                <div>

                  <p
                    className={`text-sm font-semibold ${isAvailable
                      ? "text-emerald-700"
                      : isLimited
                        ? "text-amber-700"
                        : "text-slate-600"
                      }`}
                  >
                    {isAvailable
                      ? "Available for booking"
                      : availabilityText}
                  </p>

                  <p
                    className={`mt-0.5 text-xs ${isAvailable
                      ? "text-emerald-600"
                      : isLimited
                        ? "text-amber-600"
                        : "text-slate-500"
                      }`}
                  >
                    {isAvailable
                      ? "This workspace is currently available."
                      : isLimited
                        ? "Limited availability. Please choose your dates carefully."
                        : "This workspace is currently not accepting new bookings."}
                  </p>

                </div>

              </div>

              {bookedRanges.length > 0 && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                  <h3 className="text-sm font-semibold text-slate-800">Upcoming reservations</h3>
                  <ul className="mt-2 space-y-1 text-xs text-slate-500">
                    {bookedRanges.slice(0, 5).map((range) => (
                      <li key={`${range.startDate}-${range.endDate}`}>
                        {new Date(range.startDate).toLocaleDateString()} – {new Date(range.endDate).toLocaleDateString()} · {range.status === "PENDING" ? "Request pending" : "Confirmed"}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            </section>

            <WorkspaceReviews workspaceId={workspace.id} />
          </div>

          {/* =====================================
              RIGHT BOOKING CARD
          ===================================== */}

          <aside className="lg:sticky lg:top-24 lg:h-fit">

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-6">

              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Starting from
              </p>

              <div className="mt-1 flex items-baseline gap-1">

                <span className="text-3xl font-bold text-slate-900">
                  ₹
                  {workspace.price.toLocaleString(
                    "en-IN"
                  )}
                </span>

                <span className="text-sm text-slate-500">
                  /month
                </span>

              </div>

              {/* Availability */}

              <div
                className={`mt-5 flex items-center gap-2 rounded-xl p-3 ${isAvailable
                  ? "bg-emerald-50"
                  : isLimited
                    ? "bg-amber-50"
                    : "bg-slate-100"
                  }`}
              >

                <CheckCircle2
                  size={17}
                  className={
                    isAvailable
                      ? "text-emerald-600"
                      : isLimited
                        ? "text-amber-600"
                        : "text-slate-500"
                  }
                />

                <span
                  className={`text-sm font-semibold ${isAvailable
                    ? "text-emerald-700"
                    : isLimited
                      ? "text-amber-700"
                      : "text-slate-600"
                    }`}
                >
                  {availabilityText}
                </span>

              </div>

              <div className="my-5 border-t border-slate-100" />

              {/* Quick information */}

              <div className="space-y-4">

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Capacity
                  </span>

                  <span className="text-sm font-semibold text-slate-900">
                    {workspace.capacity} people
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Area
                  </span>

                  <span className="text-sm font-semibold text-slate-900">
                    {workspace.area} sq.ft
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Type
                  </span>

                  <span className="text-sm font-semibold text-slate-900">
                    {workspace.type}
                  </span>
                </div>

              </div>

              {/* =================================================
                  BOOKING FORM
              ================================================= */}

              {showBookingForm ? (
                <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/50 p-4">

                  <div className="flex items-center justify-between">

                    <div>
                      <h3 className="font-bold text-slate-900">
                        Book this workspace
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        Submit a booking request
                      </p>
                      {availabilitySchedule?.weekly?.length > 0 && (
                        <p className="mt-2 text-xs leading-5 text-slate-500">
                          Hours: {availabilitySchedule.weekly.filter((day) => day.isOpen).map((day) => `${day.day} ${day.openTime}-${day.closeTime}`).join(", ") || "Currently closed"}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowBookingForm(false);
                        setBookingError("");
                        setBookingSuccess("");
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white hover:text-slate-700"
                      aria-label="Close booking form"
                    >
                      <X size={17} />
                    </button>

                  </div>

                  <form
                    onSubmit={handleBookingSubmit}
                    className="mt-5 space-y-4"
                  >

                    {/* Start date */}

                    <div>
                      <label
                        htmlFor="startDate"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        Start date
                      </label>

                      <input
                        id="startDate"
                        name="startDate"
                        type="date"
                        value={
                          bookingData.startDate
                        }
                        onChange={
                          handleBookingChange
                        }
                        min={today}
                        required
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    {/* End date */}

                    <div>
                      <label
                        htmlFor="endDate"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        End date
                      </label>

                      <input
                        id="endDate"
                        name="endDate"
                        type="date"
                        value={
                          bookingData.endDate
                        }
                        onChange={
                          handleBookingChange
                        }
                        min={
                          bookingData.startDate ||
                          today
                        }
                        required
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    {/* Booking type */}

                    <div>
                      <label
                        htmlFor="bookingType"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        Booking plan
                      </label>

                      <select
                        id="bookingType"
                        name="bookingType"
                        value={
                          bookingData.bookingType
                        }
                        onChange={
                          handleBookingChange
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      >
                        <option value="DAILY">
                          Daily
                        </option>

                        <option value="WEEKLY">
                          Weekly
                        </option>

                        <option value="MONTHLY">
                          Monthly
                        </option>
                      </select>
                    </div>

                    {/* Notes */}

                    <div>
                      <label
                        htmlFor="notes"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        Notes
                        <span className="font-normal text-slate-400">
                          {" "}
                          (optional)
                        </span>
                      </label>

                      <textarea
                        id="notes"
                        name="notes"
                        rows="3"
                        maxLength={500}
                        value={
                          bookingData.notes
                        }
                        onChange={
                          handleBookingChange
                        }
                        placeholder="Tell the provider anything they should know..."
                        className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />

                      <p className="mt-1 text-right text-[11px] text-slate-400">
                        {bookingData.notes.length}/500
                      </p>
                    </div>

                    {/* Error */}

                    {bookingError && (
                      <div
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium leading-5 text-red-600"
                      >
                        {bookingError}
                      </div>
                    )}

                    {/* Success */}

                    {bookingSuccess && (
                      <div
                        role="status"
                        className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium leading-5 text-emerald-700"
                      >
                        <div className="flex items-start gap-2">
                          <CheckCircle2
                            size={16}
                            className="mt-0.5 shrink-0 text-emerald-600"
                          />

                          <span>
                            {bookingSuccess}
                          </span>
                        </div>

                        <Link
                          to="/dashboard/bookings"
                          className="mt-3 inline-flex items-center gap-1.5 font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
                        >
                          View My Bookings
                          <ArrowLeft
                            size={13}
                            className="rotate-180"
                          />
                        </Link>
                      </div>
                    )}

                    {/* Submit */}

                    <button
                      type="submit"
                      disabled={
                        bookingLoading ||
                        !isAvailable
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {bookingLoading ? (
                        <>
                          <LoaderCircle
                            size={17}
                            className="animate-spin"
                          />

                          Submitting...
                        </>
                      ) : (
                        <>
                          <CalendarCheck
                            size={17}
                          />

                          Submit Booking Request
                        </>
                      )}
                    </button>

                  </form>
                </div>
              ) : (
                /* =================================================
                   ACTIONS
                ================================================= */

                <div className="mt-6 space-y-3">

                  <button
                    type="button"
                    onClick={handleBookWorkspace}
                    disabled={!isAvailable}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:shadow-md ${isAvailable
                      ? "bg-blue-600 hover:bg-blue-700"
                      : "cursor-not-allowed bg-slate-400"
                      }`}
                  >
                    <CalendarCheck size={17} />

                    {isAvailable
                      ? "Book Workspace"
                      : workspace.availability ===
                        "LIMITED"
                        ? "Limited Availability"
                        : "Currently Unavailable"}
                  </button>

                  {/* Inquiry */}

                  {isAuthenticated ? (
                    showInquiryForm ? (
                      <form
                        onSubmit={handleInquirySubmit}
                        className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-bold text-slate-900">Contact the owner</h3>
                            <p className="mt-1 text-xs text-slate-500">Ask a question before booking.</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowInquiryForm(false)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-slate-700"
                            aria-label="Close inquiry form"
                          >
                            <X size={17} />
                          </button>
                        </div>

                        <textarea
                          value={inquiryMessage}
                          onChange={(event) => setInquiryMessage(event.target.value)}
                          maxLength={1000}
                          rows={4}
                          required
                          placeholder="What would you like to know about this workspace?"
                          className="mt-4 w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                        <p className="mt-1 text-right text-[11px] text-slate-400">{inquiryMessage.length}/1000</p>

                        {inquiryError && <p role="alert" className="mt-2 rounded-lg bg-red-50 p-2.5 text-xs font-medium text-red-600">{inquiryError}</p>}
                        {inquirySuccess && <p role="status" className="mt-2 rounded-lg bg-emerald-50 p-2.5 text-xs font-medium text-emerald-700">{inquirySuccess}</p>}

                        <button
                          type="submit"
                          disabled={inquiryLoading}
                          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                        >
                          {inquiryLoading ? <LoaderCircle size={16} className="animate-spin" /> : <Send size={16} />}
                          {inquiryLoading ? "Sending..." : "Send Inquiry"}
                        </button>
                        {inquirySuccess && <Link to="/dashboard/inquiries" className="mt-3 block text-center text-xs font-semibold text-indigo-700 underline">View My Inquiries</Link>}
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setInquiryError("");
                          setInquirySuccess("");
                          setShowInquiryForm(true);
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        <Send size={16} />
                        Send an Inquiry
                      </button>
                    )
                  ) : (
                    <Link
                      to="/login"
                      state={{
                        from: `/spaces/${workspace.id}`,
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <Send size={16} />
                      Sign in to Inquire
                    </Link>
                  )}

                </div>
              )}

              {/* Security / information */}

              <div className="mt-5 flex items-start gap-2 text-xs leading-5 text-slate-400">

                <ShieldCheck
                  size={14}
                  className="mt-0.5 shrink-0"
                />

                <span>
                  {isAuthenticated
                    ? "Your booking request will be sent to the space provider for approval."
                    : "Sign in to book a workspace or contact the space provider."}
                </span>

              </div>

            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default SpaceDetails;

