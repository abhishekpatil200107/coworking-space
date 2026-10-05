import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Users,
  Maximize,
  CheckCircle2,
  XCircle,
  Clock,
  LoaderCircle,
  AlertCircle,
  Eye,
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../../services/api";

const workspaceTypeLabels = {
  HOT_DESK: "Hot Desk",
  DEDICATED_DESK: "Dedicated Desk",
  PRIVATE_CABIN: "Private Cabin",
  MEETING_ROOM: "Meeting Room",
  VIRTUAL_OFFICE: "Virtual Office",
};

const getWorkspaceImage = (images) => {
  if (images && images.length > 0) {
    return images[0];
  }

  return "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80";
};

function AdminWorkspaces() {
  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");

  const fetchPendingWorkspaces = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/admin/workspaces/pending"
      );

      setWorkspaces(
        response.data?.workspaces || []
      );
    } catch (error) {
      console.error(
        "Failed to fetch pending workspaces:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Unable to load pending workspaces."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // This effect intentionally loads remote data on mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPendingWorkspaces();
  }, []);

  const handleApprove = async (workspaceId) => {
    try {
      setActionId(workspaceId);

      const response = await api.patch(
        `/admin/workspaces/${workspaceId}/approve`
      );

      toast.success(
        response.data?.message ||
          "Workspace approved successfully."
      );

      setWorkspaces((current) =>
        current.filter(
          (workspace) =>
            workspace._id !== workspaceId
        )
      );
    } catch (error) {
      console.error(
        "Approve workspace error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Unable to approve workspace."
      );
    } finally {
      setActionId(null);
    }
  };

  const handleReject = async (workspaceId) => {
    const confirmed = window.confirm(
      "Are you sure you want to reject this workspace?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionId(workspaceId);

      const response = await api.patch(
        `/admin/workspaces/${workspaceId}/reject`
      );

      toast.success(
        response.data?.message ||
          "Workspace rejected successfully."
      );

      setWorkspaces((current) =>
        current.filter(
          (workspace) =>
            workspace._id !== workspaceId
        )
      );
    } catch (error) {
      console.error(
        "Reject workspace error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Unable to reject workspace."
      );
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* =========================================
          HEADER
      ========================================== */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to Admin Dashboard
          </Link>

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Building2 size={24} />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Workspace Approvals
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Review and manage workspace verification
                  requests.
                </p>
              </div>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700">
              <Clock size={16} />

              {workspaces.length} Pending
            </div>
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
                size={38}
                className="mx-auto animate-spin text-blue-600"
              />

              <p className="mt-4 text-sm font-medium text-slate-600">
                Loading pending workspaces...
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

                <button
                  type="button"
                  onClick={fetchPendingWorkspaces}
                  className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading &&
          !error &&
          workspaces.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={30} />
              </div>

              <h2 className="mt-5 text-xl font-bold text-slate-900">
                All caught up!
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                There are currently no workspaces waiting
                for approval.
              </p>

              <Link
                to="/admin"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <ArrowLeft size={17} />
                Back to Dashboard
              </Link>
            </div>
          )}

        {/* WORKSPACE CARDS */}
        {!loading &&
          !error &&
          workspaces.length > 0 && (
            <div className="grid gap-6 lg:grid-cols-2">
              {workspaces.map((workspace) => {
                const isProcessing =
                  actionId === workspace._id;

                return (
                  <article
                    key={workspace._id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    {/* IMAGE */}
                    <div className="relative h-56 overflow-hidden bg-slate-100">
                      <img
                        src={getWorkspaceImage(
                          workspace.images
                        )}
                        alt={workspace.name}
                        className="h-full w-full object-cover"
                      />

                      <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
                        <Clock size={14} />
                        Pending Approval
                      </div>
                    </div>

                    {/* CONTENT */}
                    <div className="p-5 sm:p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h2 className="text-xl font-bold text-slate-900">
                            {workspace.name}
                          </h2>

                          <div className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
                            <MapPin
                              size={15}
                              className="shrink-0"
                            />

                            <span>
                              {workspace.location
                                ?.address ||
                                "Address unavailable"}
                              {workspace.location
                                ?.city
                                ? `, ${workspace.location.city}`
                                : ""}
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

                      {/* OWNER */}
                      <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Submitted By
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {workspace.owner?.name ||
                            "Unknown Owner"}
                        </p>

                        <p className="mt-0.5 text-sm text-slate-500">
                          {workspace.owner?.email ||
                            "Email unavailable"}
                        </p>

                        {workspace.owner?.phone && (
                          <p className="mt-0.5 text-sm text-slate-500">
                            {workspace.owner.phone}
                          </p>
                        )}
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
                            {workspace.capacity}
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

                      {/* DESCRIPTION */}
                      <div className="mt-5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Description
                        </p>

                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                          {workspace.description}
                        </p>
                      </div>

                      {/* AMENITIES */}
                      {workspace.amenities?.length >
                        0 && (
                        <div className="mt-5">
                          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Amenities
                          </p>

                          <div className="flex flex-wrap gap-2">
                            {workspace.amenities.map(
                              (amenity) => (
                                <span
                                  key={amenity}
                                  className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600"
                                >
                                  {amenity}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      )}

                      {/* ACTIONS */}
                      <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                        <Link
                          to={`/admin/workspaces/${workspace._id}`}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Eye size={17} />
                          View Details
                        </Link>

                        <button
                          type="button"
                          disabled={isProcessing}
                          onClick={() =>
                            handleReject(
                              workspace._id
                            )
                          }
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isProcessing ? (
                            <LoaderCircle
                              size={17}
                              className="animate-spin"
                            />
                          ) : (
                            <XCircle size={17} />
                          )}

                          Reject
                        </button>

                        <button
                          type="button"
                          disabled={isProcessing}
                          onClick={() =>
                            handleApprove(
                              workspace._id
                            )
                          }
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isProcessing ? (
                            <LoaderCircle
                              size={17}
                              className="animate-spin"
                            />
                          ) : (
                            <CheckCircle2
                              size={17}
                            />
                          )}

                          Approve
                        </button>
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

export default AdminWorkspaces;
