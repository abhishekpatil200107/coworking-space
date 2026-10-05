import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Clock3,
  MapPin,
  UserRound,
  Building2,
  ArrowLeft,
  Eye,
  FileText,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Ban,
} from "lucide-react";

import api from "../../services/api";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Cancellation states
  const [cancellingId, setCancellingId] = useState(null);
  const [cancelError, setCancelError] = useState("");
  const [cancelSuccess, setCancelSuccess] = useState("");

  // =====================================================
  // FETCH BOOKINGS
  // =====================================================
  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/bookings/my-bookings");

      setBookings(response.data?.bookings || []);
    } catch (err) {
      console.error("Fetch bookings error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your bookings. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Load the user's bookings when the page mounts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBookings();
  }, []);

  // =====================================================
  // CANCEL BOOKING
  // =====================================================
  const handleCancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setCancellingId(bookingId);
      setCancelError("");
      setCancelSuccess("");

      const response = await api.patch(
        `/bookings/${bookingId}/cancel`
      );

      setCancelSuccess(
        response.data?.message ||
          "Booking cancelled successfully."
      );

      // Refresh bookings
      await fetchBookings();
    } catch (err) {
      console.error("Cancel booking error:", err);

      setCancelError(
        err.response?.data?.message ||
          "Unable to cancel this booking. Please try again."
      );
    } finally {
      setCancellingId(null);
    }
  };

  // =====================================================
  // FORMAT DATE
  // =====================================================
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =====================================================
  // FORMAT WORKSPACE TYPE
  // =====================================================
  const formatWorkspaceType = (type) => {
    if (!type) return "Workspace";

    return type
      .split("_")
      .map(
        (word) =>
          word.charAt(0).toUpperCase() +
          word.slice(1).toLowerCase()
      )
      .join(" ");
  };

  // =====================================================
  // STATUS STYLES
  // =====================================================
  const getStatusStyles = (status) => {
    switch (status) {
      case "CONFIRMED":
        return {
          wrapper:
            "bg-emerald-50 text-emerald-700 border-emerald-200",
          icon: <CheckCircle2 size={15} />,
          label: "Confirmed",
        };

      case "REJECTED":
        return {
          wrapper:
            "bg-red-50 text-red-700 border-red-200",
          icon: <XCircle size={15} />,
          label: "Rejected",
        };

      case "CANCELLED":
        return {
          wrapper:
            "bg-slate-100 text-slate-600 border-slate-200",
          icon: <Ban size={15} />,
          label: "Cancelled",
        };

      case "COMPLETED":
        return {
          wrapper:
            "bg-blue-50 text-blue-700 border-blue-200",
          icon: <CheckCircle2 size={15} />,
          label: "Completed",
        };

      default:
        return {
          wrapper:
            "bg-amber-50 text-amber-700 border-amber-200",
          icon: <AlertCircle size={15} />,
          label: "Pending",
        };
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* =========================================================
          HEADER
      ========================================================= */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            to="/dashboard"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                <CalendarDays size={14} />
                Booking Management
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                My Bookings
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                View and manage all your workspace booking requests
                from one place.
              </p>
            </div>

            <Link
              to="/spaces"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Building2 size={18} />
              Explore More Spaces
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================
          CONTENT
      ========================================================= */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Success Message */}
        {cancelSuccess && (
          <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-center gap-3">
              <CheckCircle2
                size={20}
                className="shrink-0 text-emerald-600"
              />

              <p className="text-sm font-medium text-emerald-800">
                {cancelSuccess}
              </p>
            </div>
          </div>
        )}

        {/* Cancellation Error */}
        {cancelError && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-center gap-3">
              <XCircle
                size={20}
                className="shrink-0 text-red-600"
              />

              <p className="text-sm font-medium text-red-800">
                {cancelError}
              </p>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex min-h-[350px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading your bookings...
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <div className="flex items-start gap-3">
              <XCircle
                className="mt-0.5 text-red-600"
                size={20}
              />

              <div>
                <h2 className="font-semibold text-red-800">
                  Unable to load bookings
                </h2>

                <p className="mt-1 text-sm text-red-700">
                  {error}
                </p>

                <button
                  onClick={fetchBookings}
                  className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Empty */}
        {!loading &&
          !error &&
          bookings.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <CalendarDays size={30} />
              </div>

              <h2 className="mt-5 text-xl font-bold text-slate-900">
                No bookings yet
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                You haven't submitted any workspace booking
                requests yet. Explore available spaces and find
                the perfect workspace for your team.
              </p>

              <Link
                to="/spaces"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Explore Spaces
              </Link>
            </div>
          )}

        {/* =========================================================
            BOOKING LIST
        ========================================================= */}
        {!loading &&
          !error &&
          bookings.length > 0 && (
            <div className="space-y-5">
              {/* Summary */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">
                    Total Bookings
                  </p>

                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {bookings.length}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">
                    Pending Requests
                  </p>

                  <p className="mt-2 text-3xl font-bold text-amber-600">
                    {
                      bookings.filter(
                        (booking) =>
                          booking.status === "PENDING"
                      ).length
                    }
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">
                    Confirmed
                  </p>

                  <p className="mt-2 text-3xl font-bold text-emerald-600">
                    {
                      bookings.filter(
                        (booking) =>
                          booking.status === "CONFIRMED"
                      ).length
                    }
                  </p>
                </div>
              </div>

              {/* Booking Cards */}
              {bookings.map((booking) => {
                const status = getStatusStyles(
                  booking.status
                );

                const canCancel =
                  booking.status === "PENDING" ||
                  booking.status === "CONFIRMED";

                return (
                  <article
                    key={booking._id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                  >
                    {/* Top */}
                    <div className="border-b border-slate-100 p-5 sm:p-6">
                      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                        <div className="flex gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <Building2 size={23} />
                          </div>

                          <div>
                            <h2 className="text-lg font-bold text-slate-900">
                              {booking.workspace?.name ||
                                "Workspace"}
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                              {formatWorkspaceType(
                                booking.workspace
                                  ?.workspaceType
                              )}
                            </p>

                            {booking.workspace?.location
                              ?.city && (
                              <div className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
                                <MapPin size={15} />

                                <span>
                                  {
                                    booking.workspace.location
                                      .city
                                  }
                                  ,{" "}
                                  {
                                    booking.workspace.location
                                      .state
                                  }
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div
                          className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${status.wrapper}`}
                        >
                          {status.icon}
                          {status.label}
                        </div>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-4 sm:p-6">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          Start Date
                        </p>

                        <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                          <CalendarDays
                            size={17}
                            className="text-blue-600"
                          />

                          {formatDate(
                            booking.startDate
                          )}
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          End Date
                        </p>

                        <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                          <CalendarDays
                            size={17}
                            className="text-blue-600"
                          />

                          {formatDate(
                            booking.endDate
                          )}
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          Booking Type
                        </p>

                        <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                          <Clock3
                            size={17}
                            className="text-blue-600"
                          />

                          {booking.bookingType ||
                            "N/A"}
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          Owner
                        </p>

                        <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                          <UserRound
                            size={17}
                            className="text-blue-600"
                          />

                          {booking.owner?.name ||
                            "Space Owner"}
                        </div>
                      </div>
                    </div>

                    {/* Notes */}
                    {booking.notes && (
                      <div className="mx-5 mb-5 rounded-xl bg-slate-50 p-4 sm:mx-6 sm:mb-6">
                        <div className="flex items-start gap-2">
                          <FileText
                            size={17}
                            className="mt-0.5 shrink-0 text-slate-500"
                          />

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                              Your Notes
                            </p>

                            <p className="mt-1 text-sm leading-6 text-slate-600">
                              {booking.notes}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Owner Response */}
                    {booking.responseNote && (
                      <div className="mx-5 mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4 sm:mx-6 sm:mb-6">
                        <p className="text-xs font-semibold uppercase tracking-wide text-blue-500">
                          Owner Response
                        </p>

                        <p className="mt-1 text-sm leading-6 text-blue-800">
                          {booking.responseNote}
                        </p>
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex flex-col justify-between gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                      <p className="text-xs text-slate-400">
                        Booking ID:{" "}
                        <span className="font-medium text-slate-500">
                          {booking._id}
                        </span>
                      </p>

                      <div className="flex flex-col gap-2 sm:flex-row">
                        {/* Cancel Booking */}
                        {canCancel && (
                          <button
                            type="button"
                            onClick={() =>
                              handleCancelBooking(
                                booking._id
                              )
                            }
                            disabled={
                              cancellingId ===
                              booking._id
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {cancellingId ===
                            booking._id ? (
                              <>
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-200 border-t-red-600" />
                                Cancelling...
                              </>
                            ) : (
                              <>
                                <Ban size={16} />
                                Cancel Booking
                              </>
                            )}
                          </button>
                        )}

                        {/* View Workspace */}
                        <Link
                          to={`/spaces/${booking.workspace?._id}`}
                          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:text-blue-600"
                        >
                          <Eye size={16} />
                          View Workspace
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
      </main>
    </div>
  );
}

export default MyBookings;
