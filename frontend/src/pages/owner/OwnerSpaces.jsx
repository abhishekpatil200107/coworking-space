import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Users,
  Maximize,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../services/api";

const workspaceTypeLabels = {
  HOT_DESK: "Hot Desk",
  DEDICATED_DESK: "Dedicated Desk",
  PRIVATE_CABIN: "Private Cabin",
  MEETING_ROOM: "Meeting Room",
  VIRTUAL_OFFICE: "Virtual Office",
};

const verificationConfig = {
  PENDING: {
    label: "Pending Approval",
    icon: Clock,
    className:
      "bg-amber-50 text-amber-700 border-amber-200",
  },
  APPROVED: {
    label: "Approved",
    icon: CheckCircle2,
    className:
      "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  REJECTED: {
    label: "Rejected",
    icon: XCircle,
    className:
      "bg-red-50 text-red-700 border-red-200",
  },
};

const availabilityConfig = {
  AVAILABLE: {
    label: "Available",
    className:
      "bg-emerald-50 text-emerald-700",
  },
  LIMITED: {
    label: "Limited",
    className:
      "bg-amber-50 text-amber-700",
  },
  FULL: {
    label: "Full",
    className:
      "bg-red-50 text-red-700",
  },
};

const getWorkspaceImage = (images) =>
  images?.find((image) => typeof image === "string" && image.trim()) || "/images/workspace-hero.webp";

function OwnerSpaces() {
  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const handleToggleStatus = async (workspace) => {
    const newStatus = !workspace.isActive;

    const action = newStatus ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${workspace.name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.patch(
        `/workspaces/${workspace._id}/status`,
        {
          isActive: newStatus,
        }
      );

      toast.success(
        newStatus
          ? "Workspace activated successfully."
          : "Workspace deactivated successfully."
      );

      setWorkspaces((current) => current.map((item) =>
        item._id === workspace._id ? { ...item, isActive: newStatus } : item
      ));
    } catch (error) {
      console.error(
        "Update workspace status error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
        "Failed to update workspace status."
      );
    }
  };

  useEffect(() => {
    const fetchOwnerWorkspaces = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          "/workspaces/owner/my-spaces"
        );

        setWorkspaces(
          response.data?.workspaces || []
        );
      } catch (error) {
        console.error(
          "Failed to fetch owner workspaces:",
          error
        );

        setError(
          error.response?.data?.message ||
          "Unable to load your workspaces."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOwnerWorkspaces();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* =========================================
          HEADER
      ========================================== */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Link
                to="/owner"
                className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
              >
                <ArrowLeft size={16} />
                Back to Dashboard
              </Link>

              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <Building2 size={24} />
                </div>

                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    My Spaces
                  </h1>

                  <p className="mt-1 text-sm text-slate-500">
                    Manage and monitor your workspace listings.
                  </p>
                </div>
              </div>
            </div>

            <Link
              to="/owner/spaces/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus size={18} />
              Add New Space
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================
          CONTENT
      ========================================== */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* LOADING */}
        {loading && (
          <div className="flex min-h-[350px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <div className="text-center">
              <LoaderCircle
                size={36}
                className="mx-auto animate-spin text-blue-600"
              />

              <p className="mt-4 text-sm font-medium text-slate-600">
                Loading your workspaces...
              </p>
            </div>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <div className="flex items-start gap-3">
              <AlertCircle
                size={22}
                className="mt-0.5 shrink-0 text-red-600"
              />

              <div>
                <h2 className="font-semibold text-red-800">
                  Unable to load workspaces
                </h2>

                <p className="mt-1 text-sm text-red-700">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading &&
          !error &&
          workspaces.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Building2 size={30} />
              </div>

              <h2 className="mt-5 text-xl font-bold text-slate-900">
                No workspaces yet
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                You haven't added any workspace listings yet.
                Create your first workspace to start receiving
                bookings and inquiries.
              </p>

              <Link
                to="/owner/spaces/new"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <Plus size={18} />
                Add Your First Space
              </Link>
            </div>
          )}

        {/* WORKSPACE GRID */}
        {!loading &&
          !error &&
          workspaces.length > 0 && (
            <>
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    Total spaces
                  </p>

                  <p className="text-2xl font-bold text-slate-900">
                    {workspaces.length}
                  </p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                {workspaces.map((workspace) => {
                  const verification =
                    verificationConfig[
                    workspace.verificationStatus
                    ] ||
                    verificationConfig.PENDING;

                  const VerificationIcon =
                    verification.icon;

                  const availability =
                    availabilityConfig[
                    workspace.availability
                    ] ||
                    availabilityConfig.AVAILABLE;

                  return (
                    <article
                      key={workspace._id}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      {/* IMAGE */}
                      <div className="relative h-52 overflow-hidden bg-slate-100">
                        <img
                          src={getWorkspaceImage(
                            workspace.images
                          )}
                          alt={workspace.name}
                          className="h-full w-full object-cover"
                          onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/images/workspace-hero.webp"; }}
                        />

                        <div className="absolute left-4 top-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${verification.className}`}
                          >
                            <VerificationIcon size={14} />
                            {verification.label}
                          </span>
                        </div>

                        <div className="absolute right-4 top-4">
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${availability.className}`}
                          >
                            {availability.label}
                          </span>
                        </div>
                      </div>

                      {/* CONTENT */}
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h2 className="text-lg font-bold text-slate-900">
                              {workspace.name}
                            </h2>

                            <div className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
                              <MapPin
                                size={15}
                                className="shrink-0"
                              />

                              <span>
                                {workspace.location
                                  ?.city ||
                                  "Location unavailable"}
                                {workspace.location
                                  ?.state
                                  ? `, ${workspace.location.state}`
                                  : ""}
                              </span>
                            </div>
                          </div>

                          <div className="shrink-0 rounded-xl bg-blue-50 px-3 py-2 text-right">
                            <p className="text-xs text-slate-500">
                              Monthly
                            </p>

                            <p className="font-bold text-blue-700">
                              ₹
                              {(
                                workspace.pricing
                                  ?.monthly || 0
                              ).toLocaleString("en-IN")}
                            </p>
                          </div>
                        </div>

                        {/* DETAILS */}
                        <div className="mt-5 grid grid-cols-3 gap-3">
                          <div className="rounded-xl bg-slate-50 p-3">
                            <Users
                              size={17}
                              className="text-slate-500"
                            />

                            <p className="mt-2 text-xs text-slate-500">
                              Capacity
                            </p>

                            <p className="mt-0.5 text-sm font-semibold text-slate-800">
                              {workspace.capacity} people
                            </p>
                          </div>

                          <div className="rounded-xl bg-slate-50 p-3">
                            <Maximize
                              size={17}
                              className="text-slate-500"
                            />

                            <p className="mt-2 text-xs text-slate-500">
                              Area
                            </p>

                            <p className="mt-0.5 text-sm font-semibold text-slate-800">
                              {workspace.area} sq.ft
                            </p>
                          </div>

                          <div className="rounded-xl bg-slate-50 p-3">
                            <Building2
                              size={17}
                              className="text-slate-500"
                            />

                            <p className="mt-2 text-xs text-slate-500">
                              Type
                            </p>

                            <p className="mt-0.5 truncate text-sm font-semibold text-slate-800">
                              {workspaceTypeLabels[
                                workspace.workspaceType
                              ] ||
                                workspace.workspaceType}
                            </p>
                          </div>
                        </div>

                        {/* AMENITIES */}
                        {workspace.amenities?.length >
                          0 && (
                            <div className="mt-5">
                              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Amenities
                              </p>

                              <div className="flex flex-wrap gap-2">
                                {workspace.amenities
                                  .slice(0, 4)
                                  .map((amenity) => (
                                    <span
                                      key={amenity}
                                      className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600"
                                    >
                                      {amenity}
                                    </span>
                                  ))}

                                {workspace.amenities.length >
                                  4 && (
                                    <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-500">
                                      +
                                      {workspace.amenities
                                        .length - 4}{" "}
                                      more
                                    </span>
                                  )}
                              </div>
                            </div>
                          )}

                        {/* ACTIONS */}
                        <div className="flex flex-col gap-3 sm:flex-row">
                          {/* View */}
                          <Link
                            to={`/spaces/${workspace._id}`}
                            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                          >
                            View
                          </Link>

                          {/* Edit */}
                          <Link
                            to={`/owner/spaces/edit/${workspace._id}`}
                            className="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-blue-700"
                          >
                            Edit
                          </Link>

                          {/* Activate / Deactivate */}
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(workspace)}
                            className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${workspace.isActive
                                ? "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                                : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              }`}
                          >
                            {workspace.isActive
                              ? "Deactivate"
                              : "Activate"}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
      </main>
    </div>
  );
}

export default OwnerSpaces;
