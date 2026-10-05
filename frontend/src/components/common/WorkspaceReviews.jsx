import { useEffect, useMemo, useState } from "react";
import { MessageSquare, Send, Star } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

function WorkspaceReviews({ workspaceId }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ averageRating: null, count: 0 });
  const [eligibleBookings, setEligibleBookings] = useState([]);
  const [bookingId, setBookingId] = useState("");
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    api.get(`/reviews/workspace/${workspaceId}`).then(({ data }) => {
      if (!active) return;
      setReviews(data.reviews || []);
      setSummary({ averageRating: data.averageRating, count: data.count || 0 });
    }).catch(() => { if (active) setError("Reviews could not be loaded."); });
    return () => { active = false; };
  }, [workspaceId]);

  useEffect(() => {
    if (user?.role !== "USER") return undefined;
    let active = true;
    api.get("/bookings/my-bookings").then(({ data }) => {
      if (!active) return;
      const alreadyReviewed = new Set(reviews.map((review) => String(review.booking)));
      const candidates = (data.bookings || []).filter((booking) =>
        String(booking.workspace?._id) === String(workspaceId)
        && ["CONFIRMED", "COMPLETED"].includes(booking.status)
        && new Date(booking.endDate) <= new Date()
        && !alreadyReviewed.has(String(booking._id))
      );
      setEligibleBookings(candidates);
      setBookingId(candidates[0]?._id || "");
    }).catch(() => { if (active) setEligibleBookings([]); });
    return () => { active = false; };
  }, [user?.role, workspaceId, reviews]);

  const averageLabel = useMemo(() => summary.averageRating == null ? "No reviews yet" : `${summary.averageRating} / 5`, [summary.averageRating]);

  const submitReview = async (event) => {
    event.preventDefault();
    if (!bookingId) return;
    try {
      setSubmitting(true); setError(""); setNotice("");
      const { data } = await api.post("/reviews", { bookingId, rating: Number(rating), comment: comment.trim() });
      setReviews((current) => [data.review, ...current]);
      setSummary((current) => ({ averageRating: current.count ? Number(((current.averageRating * current.count + Number(rating)) / (current.count + 1)).toFixed(1)) : Number(rating), count: current.count + 1 }));
      setEligibleBookings((current) => current.filter((booking) => booking._id !== bookingId));
      setBookingId(""); setComment(""); setNotice("Thanks — your verified review has been published.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to submit your review.");
    } finally { setSubmitting(false); }
  };

  return <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-bold text-slate-900">Reviews</h2><p className="mt-1 text-sm text-slate-500">Ratings from customers with completed stays.</p></div><div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800"><Star size={16} className="fill-amber-400 text-amber-500"/>{averageLabel}<span className="text-xs font-normal text-amber-700">({summary.count})</span></div></div>
    {user?.role === "USER" && eligibleBookings.length > 0 && <form onSubmit={submitReview} className="mt-5 rounded-xl border border-blue-100 bg-blue-50/50 p-4"><h3 className="text-sm font-bold text-slate-800">Share your experience</h3><div className="mt-3 grid gap-3 sm:grid-cols-[1fr_130px]"><label className="text-xs font-semibold text-slate-600">Completed booking<select value={bookingId} onChange={(event) => setBookingId(event.target.value)} className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">{eligibleBookings.map((booking) => <option key={booking._id} value={booking._id}>{new Date(booking.startDate).toLocaleDateString()} – {new Date(booking.endDate).toLocaleDateString()}</option>)}</select></label><label className="text-xs font-semibold text-slate-600">Rating<select value={rating} onChange={(event) => setRating(event.target.value)} className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">{[5, 4, 3, 2, 1].map((score) => <option key={score} value={score}>{score} / 5 stars</option>)}</select></label></div><label className="mt-3 block text-xs font-semibold text-slate-600">Comment (optional)<textarea value={comment} onChange={(event) => setComment(event.target.value)} rows={3} maxLength={1000} placeholder="How was your workspace experience?" className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"/></label><button disabled={submitting || !bookingId} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"> <Send size={15}/>{submitting ? "Submitting…" : "Submit review"}</button></form>}
    {notice && <p role="status" className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}{error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {reviews.length ? <div className="mt-5 divide-y divide-slate-100">{reviews.map((review) => <article key={review._id} className="py-4 first:pt-0"><div className="flex items-center justify-between gap-3"><div className="font-semibold text-slate-800">{review.user?.name || "Verified customer"}</div><div className="flex items-center gap-1 text-sm font-semibold text-amber-700"><Star size={14} className="fill-amber-400 text-amber-500"/>{review.rating} / 5</div></div>{review.comment && <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{review.comment}</p>}<p className="mt-2 text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString()}</p></article>)}</div> : <div className="mt-5 rounded-xl bg-slate-50 p-5 text-center"><MessageSquare size={22} className="mx-auto text-slate-300"/><p className="mt-2 text-sm text-slate-500">No customer reviews yet.</p></div>}
  </section>;
}

export default WorkspaceReviews;