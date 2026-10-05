import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  Mail,
  MessageSquare,
  Send,
  UserRound,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

function OwnerInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [activeInquiry, setActiveInquiry] = useState(null);
  const [response, setResponse] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchInquiries = async () => {
    try {
      setLoading(true);
      setError("");
      const result = await api.get("/inquiries/owner");
      setInquiries(result.data?.inquiries || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load inquiries.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Load owner inquiries when the page mounts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchInquiries();
  }, []);

  const visibleInquiries = useMemo(
    () => filter === "ALL" ? inquiries : inquiries.filter((inquiry) => inquiry.status === filter),
    [filter, inquiries]
  );

  const openResponse = (inquiry) => {
    setActiveInquiry(inquiry);
    setResponse(inquiry.ownerResponse || "");
  };

  const submitResponse = async (event) => {
    event.preventDefault();
    if (!activeInquiry || !response.trim()) return;

    try {
      setSaving(true);
      const result = await api.patch(`/inquiries/${activeInquiry._id}/respond`, { ownerResponse: response.trim() });
      setInquiries((current) => current.map((item) => item._id === activeInquiry._id ? result.data.inquiry : item));
      setActiveInquiry(null);
      setResponse("");
      toast.success(result.data?.message || "Response sent successfully.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to send response.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <Link to="/owner" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"><ArrowLeft size={17} /> Back to Owner Dashboard</Link>
          <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600"><MessageSquare size={24} /></div><div><h1 className="text-3xl font-bold tracking-tight text-slate-900">Inquiries</h1><p className="mt-1 text-sm text-slate-500">Answer questions from people interested in your spaces.</p></div></div>
            <div className="flex gap-2 rounded-xl bg-slate-100 p-1">
              {["ALL", "PENDING", "RESPONDED", "CLOSED"].map((value) => <button key={value} type="button" onClick={() => setFilter(value)} className={`rounded-lg px-3 py-2 text-xs font-semibold ${filter === value ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"}`}>{value === "ALL" ? "All" : value.charAt(0) + value.slice(1).toLowerCase()}</button>)}
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {loading && <div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-slate-200 bg-white"><LoaderCircle size={34} className="animate-spin text-blue-600" /></div>}
        {!loading && error && <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700"><div className="flex items-center gap-2 font-semibold"><AlertCircle size={19} /> Unable to load inquiries</div><p className="mt-2 text-sm">{error}</p><button type="button" onClick={fetchInquiries} className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white">Try Again</button></div>}
        {!loading && !error && visibleInquiries.length === 0 && <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center"><MessageSquare size={34} className="mx-auto text-slate-300" /><h2 className="mt-4 text-xl font-bold text-slate-900">No inquiries in this view</h2><p className="mt-2 text-sm text-slate-500">New questions from workspace users will appear here.</p></div>}
        {!loading && !error && visibleInquiries.length > 0 && <div className="space-y-5">{visibleInquiries.map((inquiry) => <article key={inquiry._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex flex-col justify-between gap-4 sm:flex-row"><div><div className="flex items-center gap-2 text-sm font-bold text-slate-900"><Building2 size={17} className="text-blue-600" /> {inquiry.workspace?.name || "Workspace"}</div><div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500"><span className="inline-flex items-center gap-1"><UserRound size={14} /> {inquiry.user?.name || "User"}</span><span className="inline-flex items-center gap-1"><Mail size={14} /> {inquiry.user?.email || "No email"}</span><span>{new Date(inquiry.createdAt).toLocaleDateString("en-IN")}</span></div></div><span className={`inline-flex h-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${inquiry.status === "PENDING" ? "bg-amber-50 text-amber-700" : inquiry.status === "RESPONDED" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{inquiry.status === "PENDING" ? <Clock3 size={14} /> : <CheckCircle2 size={14} />} {inquiry.status}</span></div><div className="mt-5 rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">User message</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{inquiry.message}</p></div>{inquiry.ownerResponse && <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">Your response</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-emerald-900">{inquiry.ownerResponse}</p></div>}{inquiry.status !== "CLOSED" && <button type="button" onClick={() => openResponse(inquiry)} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"><Send size={15} /> {inquiry.status === "RESPONDED" ? "Update Response" : "Reply to Inquiry"}</button>}</article>)}</div>}
      </main>

      {activeInquiry && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"><div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between"><div><h2 className="text-xl font-bold text-slate-900">Reply to {activeInquiry.user?.name || "user"}</h2><p className="mt-1 text-sm text-slate-500">{activeInquiry.workspace?.name || "Workspace"}</p></div><button type="button" onClick={() => setActiveInquiry(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Close response dialog"><X size={19} /></button></div><form onSubmit={submitResponse} className="mt-5"><label htmlFor="ownerResponse" className="text-sm font-semibold text-slate-700">Your response</label><textarea id="ownerResponse" value={response} onChange={(event) => setResponse(event.target.value)} maxLength={1000} rows={6} required className="mt-2 w-full resize-none rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" placeholder="Write a helpful response..." /><p className="mt-1 text-right text-xs text-slate-400">{response.length}/1000</p><button type="submit" disabled={saving || !response.trim()} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{saving ? <LoaderCircle size={17} className="animate-spin" /> : <Send size={17} />} {saving ? "Sending..." : "Send Response"}</button></form></div></div>}
    </div>
  );
}

export default OwnerInquiries;
