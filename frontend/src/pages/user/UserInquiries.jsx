import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  MessageSquare,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

const statusConfig = {
  PENDING: {
    label: "Awaiting response",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    icon: Clock3,
  },
  RESPONDED: {
    label: "Owner responded",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    icon: CheckCircle2,
  },
  CLOSED: {
    label: "Closed",
    className: "border-slate-200 bg-slate-100 text-slate-600",
    icon: XCircle,
  },
};

function UserInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [closingId, setClosingId] = useState("");

  const fetchInquiries = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/inquiries/my");
      setInquiries(response.data?.inquiries || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load your inquiries.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Load the user's inquiries when the page mounts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchInquiries();
  }, []);

  const closeInquiry = async (inquiryId) => {
    try {
      setClosingId(inquiryId);
      const response = await api.patch(`/inquiries/${inquiryId}/close`);
      setInquiries((current) =>
        current.map((inquiry) =>
          inquiry._id === inquiryId
            ? response.data.inquiry
            : inquiry
        )
      );
      toast.success(response.data?.message || "Inquiry closed.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to close inquiry.");
    } finally {
      setClosingId("");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600">
            <ArrowLeft size={17} /> Back to Dashboard
          </Link>
          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <MessageSquare size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">My Inquiries</h1>
              <p className="mt-1 text-sm text-slate-500">Ask workspace owners questions and track their responses.</p>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {loading && (
          <div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <div className="text-center"><LoaderCircle size={34} className="mx-auto animate-spin text-blue-600" /><p className="mt-3 text-sm text-slate-500">Loading inquiries...</p></div>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
            <div className="flex items-center gap-2 font-semibold"><AlertCircle size={19} /> Unable to load inquiries</div>
            <p className="mt-2 text-sm">{error}</p>
            <button type="button" onClick={fetchInquiries} className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white">Try Again</button>
          </div>
        )}

        {!loading && !error && inquiries.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <MessageSquare size={34} className="mx-auto text-slate-300" />
            <h2 className="mt-4 text-xl font-bold text-slate-900">No inquiries yet</h2>
            <p className="mt-2 text-sm text-slate-500">Ask a workspace owner a question before you book.</p>
            <Link to="/spaces" className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white">Explore Spaces</Link>
          </div>
        )}

        {!loading && !error && inquiries.length > 0 && (
          <div className="space-y-5">
            {inquiries.map((inquiry) => {
              const config = statusConfig[inquiry.status] || statusConfig.PENDING;
              const StatusIcon = config.icon;
              return (
                <article key={inquiry._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="flex gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Building2 size={20} /></div>
                      <div>
                        <h2 className="font-bold text-slate-900">{inquiry.workspace?.name || "Workspace"}</h2>
                        <p className="mt-1 text-sm text-slate-500">{inquiry.workspace?.location?.city || "Location unavailable"} · {new Date(inquiry.createdAt).toLocaleDateString("en-IN")}</p>
                      </div>
                    </div>
                    <span className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${config.className}`}><StatusIcon size={14} /> {config.label}</span>
                  </div>

                  <div className="mt-5 rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Your message</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{inquiry.message}</p></div>
                  {inquiry.ownerResponse && <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">Owner response</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-emerald-900">{inquiry.ownerResponse}</p></div>}
                  {inquiry.status !== "CLOSED" && <button type="button" disabled={closingId === inquiry._id} onClick={() => closeInquiry(inquiry._id)} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60">{closingId === inquiry._id && <LoaderCircle size={15} className="animate-spin" />} Close inquiry</button>}
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default UserInquiries;
