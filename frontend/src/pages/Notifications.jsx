import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  CheckCheck,
  LoaderCircle,
} from "lucide-react";
import api from "../services/api";

const notificationStyles = {
  BOOKING_REQUEST: "bg-blue-50 text-blue-700",
  BOOKING_APPROVED: "bg-emerald-50 text-emerald-700",
  BOOKING_REJECTED: "bg-red-50 text-red-700",
  BOOKING_CANCELLED: "bg-slate-100 text-slate-600",
  INQUIRY_RECEIVED: "bg-indigo-50 text-indigo-700",
  INQUIRY_RESPONDED: "bg-amber-50 text-amber-700",
  MEETING_REQUEST: "bg-violet-50 text-violet-700",
  MEETING_RESPONSE: "bg-cyan-50 text-cyan-700",
};

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/notifications");
      setNotifications(response.data?.notifications || []);
      setUnreadCount(response.data?.unreadCount || 0);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Load notifications when the page mounts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchNotifications();
  }, []);

  const markRead = async (notification) => {
    if (notification.read) return;

    try {
      setActionLoading(notification._id);
      setActionMessage("");
      setActionError("");
      await api.patch(`/notifications/${notification._id}/read`);
      await fetchNotifications();
      setActionMessage("Notification marked as read.");
    } catch (err) {
      setActionError(err.response?.data?.message || "Unable to mark notification as read.");
    } finally {
      setActionLoading("");
    }
  };

  const markAllRead = async () => {
    if (unreadCount === 0) return;

    try {
      setActionLoading("all");
      setActionMessage("");
      setActionError("");
      await api.patch("/notifications/read-all");
      await fetchNotifications();
      setActionMessage("All notifications marked as read.");
    } catch (err) {
      setActionError(err.response?.data?.message || "Unable to mark all notifications as read.");
    } finally {
      setActionLoading("");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"><ArrowLeft size={17} /> Back to Home</Link>
          <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div className="flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600"><Bell size={24} /></div><div><h1 className="text-3xl font-bold tracking-tight text-slate-900">Notifications</h1><p className="mt-1 text-sm text-slate-500">Stay up to date with your bookings and inquiries.</p></div></div><button type="button" onClick={markAllRead} disabled={unreadCount === 0 || Boolean(actionLoading)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">{actionLoading === "all" ? <LoaderCircle size={17} className="animate-spin" /> : <CheckCheck size={17} />} Mark all read</button></div>
          {actionMessage && <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">{actionMessage}</p>}
          {actionError && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{actionError}</p>}
        </div>
      </section>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {!loading && error && <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700"><div className="flex items-center gap-2 font-semibold"><AlertCircle size={19} /> Unable to load notifications</div><p className="mt-2 text-sm">{error}</p><button type="button" onClick={fetchNotifications} className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white">Try Again</button></div>}
        {loading && <div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-slate-200 bg-white"><LoaderCircle size={34} className="animate-spin text-blue-600" /></div>}
        {!loading && !error && notifications.length === 0 && <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center"><Bell size={35} className="mx-auto text-slate-300" /><h2 className="mt-4 text-xl font-bold text-slate-900">You are all caught up</h2><p className="mt-2 text-sm text-slate-500">New booking and inquiry updates will appear here.</p></div>}
        {!loading && !error && notifications.length > 0 && <div className="space-y-3">{notifications.map((notification) => <div key={notification._id} className={`flex gap-4 rounded-2xl border p-5 transition ${notification.read ? "border-slate-200 bg-white" : "border-blue-100 bg-blue-50/40 shadow-sm"}`}><div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${notificationStyles[notification.type] || "bg-slate-100 text-slate-600"}`}><Bell size={18} /></div><div className="min-w-0 flex-1"><div className="flex flex-col justify-between gap-2 sm:flex-row"><h2 className="font-bold text-slate-900">{notification.title}</h2><span className="text-xs text-slate-400">{new Date(notification.createdAt).toLocaleString("en-IN")}</span></div><p className="mt-1 text-sm leading-6 text-slate-600">{notification.message}</p><div className="mt-3 flex flex-wrap gap-3">{notification.link && <Link to={notification.link} onClick={() => markRead(notification)} className="text-xs font-semibold text-blue-600 hover:underline">View details</Link>}{!notification.read && <button type="button" disabled={Boolean(actionLoading)} onClick={() => markRead(notification)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 disabled:opacity-50">{actionLoading === notification._id && <LoaderCircle size={13} className="animate-spin" />} Mark as read</button>}</div></div>{!notification.read && <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-600" aria-label="Unread" />}</div>)}</div>}
      </main>
    </div>
  );
}

export default Notifications;
