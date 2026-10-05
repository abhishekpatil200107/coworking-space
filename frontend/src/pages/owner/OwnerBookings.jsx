import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  MapPin,
  UserRound,
  Building2,
  CheckCircle2,
  XCircle,
  Clock3,
  ArrowLeft,
  Eye,
  Phone,
  Mail,
  FileText,
} from "lucide-react";

import api from "../../services/api";

function OwnerBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");
  const [rejectingBooking, setRejectingBooking] = useState(null);
  const [responseNote, setResponseNote] = useState("");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/bookings/owner");

      setBookings(response.data?.bookings || []);
    } catch (err) {
      console.error("Fetch owner bookings error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load booking requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Load booking requests when the owner page mounts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBookings();
  }, []);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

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

  const approveBooking = async (bookingId) => {
    try {
      setActionLoading(bookingId);

      const response = await api.patch(
        `/bookings/${bookingId}/approve`
      );

      const updatedBooking = response.data?.booking;

      setBookings((currentBookings) =>
        currentBookings.map((booking) =>
          booking._id === bookingId
            ? updatedBooking || {
                ...booking,
                status: "CONFIRMED",
                responseNote:
                  "Your booking request has been approved.",
              }
            : booking
        )
      );
    } catch (err) {
      console.error("Approve booking error:", err);

      alert(
        err.response?.data?.message ||
          "Unable to approve this booking."
      );
    } finally {
      setActionLoading("");
    }
  };

  const completeBooking = async (bookingId) => {
    try {
      setActionLoading(bookingId);
      const response = await api.patch(`/bookings/${bookingId}/complete`);
      const updatedBooking = response.data?.booking;
      setBookings((current) => current.map((booking) => booking._id === bookingId ? updatedBooking || { ...booking, status: "COMPLETED" } : booking));
    } catch (err) {
      alert(err.response?.data?.message || "Unable to mark this booking complete.");
    } finally {
      setActionLoading("");
    }
  };

  const openRejectModal = (booking) => {
    setRejectingBooking(booking);
    setResponseNote("");
  };

  const closeRejectModal = () => {
    if (actionLoading) return;

    setRejectingBooking(null);
    setResponseNote("");
  };

  const rejectBooking = async () => {
    if (!rejectingBooking) return;

    try {
      setActionLoading(rejectingBooking._id);

      const response = await api.patch(
        `/bookings/${rejectingBooking._id}/reject`,
        {
          responseNote:
            responseNote.trim() ||
            "Your booking request has been rejected.",
        }
      );

      const updatedBooking = response.data?.booking;

      setBookings((currentBookings) =>
        currentBookings.map((booking) =>
          booking._id === rejectingBooking._id
            ? updatedBooking || {
                ...booking,
                status: "REJECTED",
                responseNote:
                  responseNote.trim() ||
                  "Your booking request has been rejected.",
              }
            : booking
        )
      );

      closeRejectModal();
    } catch (err) {
      console.error("Reject booking error:", err);

      alert(
        err.response?.data?.message ||
          "Unable to reject this booking."
      );
    } finally {
      setActionLoading("");
    }
  };

  const getStatusStyles = (status) => {
    switch (status) {
      case "CONFIRMED":
        return {
          wrapper:
            "border-emerald-200 bg-emerald-50 text-emerald-700",
          icon: <CheckCircle2 size={15} />,
          label: "Confirmed",
        };

      case "REJECTED":
        return {
          wrapper:
            "border-red-200 bg-red-50 text-red-700",
          icon: <XCircle size={15} />,
          label: "Rejected",
        };

      case "CANCELLED":
        return {
          wrapper:
            "border-slate-200 bg-slate-100 text-slate-600",
          icon: <XCircle size={15} />,
          label: "Cancelled",
        };

      case "COMPLETED":
        return {
          wrapper:
            "border-blue-200 bg-blue-50 text-blue-700",
          icon: <CheckCircle2 size={15} />,
          label: "Completed",
        };

      default:
        return {
          wrapper:
            "border-amber-200 bg-amber-50 text-amber-700",
          icon: <Clock3 size={15} />,
          label: "Pending",
        };
    }
  };

  const pendingCount = bookings.filter(
    (booking) => booking.status === "PENDING"
  ).length;

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "CONFIRMED"
  ).length;

  const rejectedCount = bookings.filter(
    (booking) => booking.status === "REJECTED"
  ).length;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* =========================================================
          HEADER
      ========================================================= */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            to="/owner"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold text-blue-600">
                Space Owner
              </p>

              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Booking Requests
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                Review booking requests from users and manage reservations
                for your workspaces.
              </p>
            </div>

            <Link
              to="/owner/spaces"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-600"
            >
              <Building2 size={18} />
              My Workspaces
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================
          MAIN
      ========================================================= */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Summary */}
        {!loading && !error && (
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <p className="text-sm font-medium text-amber-700">
                Pending Requests
              </p>

              <p className="mt-2 text-3xl font-bold text-amber-800">
                {pendingCount}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <p className="text-sm font-medium text-emerald-700">
                Confirmed
              </p>

              <p className="mt-2 text-3xl font-bold text-emerald-800">
                {confirmedCount}
              </p>
            </div>

            <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
              <p className="text-sm font-medium text-red-700">
                Rejected
              </p>

              <p className="mt-2 text-3xl font-bold text-red-800">
                {rejectedCount}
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
                Loading booking requests...
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <div className="flex items-start gap-3">
              <XCircle
                size={20}
                className="mt-0.5 shrink-0 text-red-600"
              />

              <div>
                <h2 className="font-semibold text-red-800">
                  Unable to load booking requests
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
        {!loading && !error && bookings.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <CalendarDays size={30} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              No booking requests yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              When users request to book one of your approved workspaces,
              their booking requests will appear here.
            </p>
          </div>
        )}

        {/* Booking Cards */}
        {!loading && !error && bookings.length > 0 && (
          <div className="space-y-5">
            {bookings.map((booking) => {
              const status = getStatusStyles(
                booking.status
              );

              return (
                <article
                  key={booking._id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  {/* Card Header */}
                  <div className="border-b border-slate-100 p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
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
                                  booking.workspace
                                    .location.city
                                }
                                ,{" "}
                                {
                                  booking.workspace
                                    .location.state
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

                  {/* Customer + Booking Details */}
                  <div className="grid gap-6 p-5 md:grid-cols-2 lg:grid-cols-4 sm:p-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Customer
                      </p>

                      <div className="mt-2 flex items-center gap-2">
                        <UserRound
                          size={17}
                          className="text-blue-600"
                        />

                        <span className="text-sm font-semibold text-slate-800">
                          {booking.user?.name ||
                            "User"}
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Start Date
                      </p>

                      <div className="mt-2 flex items-center gap-2">
                        <CalendarDays
                          size={17}
                          className="text-blue-600"
                        />

                        <span className="text-sm font-semibold text-slate-800">
                          {formatDate(
                            booking.startDate
                          )}
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        End Date
                      </p>

                      <div className="mt-2 flex items-center gap-2">
                        <CalendarDays
                          size={17}
                          className="text-blue-600"
                        />

                        <span className="text-sm font-semibold text-slate-800">
                          {formatDate(
                            booking.endDate
                          )}
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Booking Type
                      </p>

                      <div className="mt-2 flex items-center gap-2">
                        <Clock3
                          size={17}
                          className="text-blue-600"
                        />

                        <span className="text-sm font-semibold text-slate-800">
                          {booking.bookingType ||
                            "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Customer Contact */}
                  <div className="mx-5 mb-5 rounded-xl bg-slate-50 p-4 sm:mx-6">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Customer Contact
                    </p>

                    <div className="flex flex-col gap-2 sm:flex-row sm:gap-6">
                      {booking.user?.email && (
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Mail
                            size={16}
                            className="text-slate-400"
                          />

                          {booking.user.email}
                        </div>
                      )}

                      {booking.user?.phone && (
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Phone
                            size={16}
                            className="text-slate-400"
                          />

                          {booking.user.phone}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* User Notes */}
                  {booking.notes && (
                    <div className="mx-5 mb-5 rounded-xl border border-slate-200 p-4 sm:mx-6">
                      <div className="flex items-start gap-2">
                        <FileText
                          size={17}
                          className="mt-0.5 shrink-0 text-slate-500"
                        />

                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                            Customer Notes
                          </p>

                          <p className="mt-1 text-sm leading-6 text-slate-600">
                            {booking.notes}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Response */}
                  {booking.responseNote && (
                    <div className="mx-5 mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4 sm:mx-6">
                      <p className="text-xs font-semibold uppercase tracking-wide text-blue-500">
                        Response
                      </p>

                      <p className="mt-1 text-sm leading-6 text-blue-800">
                        {booking.responseNote}
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <p className="text-xs text-slate-400">
                      Booking ID:{" "}
                      <span className="font-medium text-slate-500">
                        {booking._id}
                      </span>
                    </p>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      {booking.workspace?._id && (
                        <Link
                          to={`/spaces/${booking.workspace._id}`}
                          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:text-blue-600"
                        >
                          <Eye size={16} />
                          View Workspace
                        </Link>
                      )}

                      {booking.status ===
                        "PENDING" && (
                        <>
                          <button
                            onClick={() =>
                              approveBooking(
                                booking._id
                              )
                            }
                            disabled={
                              actionLoading ===
                              booking._id
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <CheckCircle2
                              size={16}
                            />

                            {actionLoading ===
                            booking._id
                              ? "Processing..."
                              : "Approve"}
                          </button>

                          <button
                            onClick={() =>
                              openRejectModal(
                                booking
                              )
                            }
                            disabled={
                              actionLoading ===
                              booking._id
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <XCircle
                              size={16}
                            />
                            Reject
                          </button>
                        </>
                      )}
                      {booking.status === "CONFIRMED" && new Date(booking.endDate) <= new Date() && (
                        <button
                          type="button"
                          onClick={() => completeBooking(booking._id)}
                          disabled={actionLoading === booking._id}
                          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <CheckCircle2 size={16} />
                          {actionLoading === booking._id ? "Processing..." : "Mark Completed"}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* =========================================================
          REJECT MODAL
      ========================================================= */}
      {rejectingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 py-6">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="border-b border-slate-100 p-6">
              <h2 className="text-xl font-bold text-slate-900">
                Reject Booking Request
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                You are rejecting the booking request from{" "}
                <span className="font-semibold text-slate-700">
                  {rejectingBooking.user?.name ||
                    "this user"}
                </span>
                .
              </p>
            </div>

            <div className="p-6">
              <label className="text-sm font-semibold text-slate-700">
                Response Note
              </label>

              <textarea
                value={responseNote}
                onChange={(event) =>
                  setResponseNote(event.target.value)
                }
                rows={4}
                placeholder="Optional reason for rejecting this booking..."
                className="mt-2 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 p-5 sm:flex-row sm:justify-end">
              <button
                onClick={closeRejectModal}
                disabled={!!actionLoading}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                onClick={rejectBooking}
                disabled={!!actionLoading}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionLoading
                  ? "Rejecting..."
                  : "Confirm Rejection"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OwnerBookings;