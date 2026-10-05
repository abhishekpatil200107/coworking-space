import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, LoaderCircle, Mail } from "lucide-react";
import { toast } from "react-hot-toast";
import { requestPasswordReset } from "../../services/authService";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await requestPasswordReset(email);
      setSubmitted(true);
      toast.success(response.message || "If an account exists, a reset link will be sent.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to request a reset link. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return <main className="flex min-h-[calc(100vh-72px)] items-center justify-center bg-slate-50 px-4 py-10"><section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8"><Link to="/login" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"><ArrowLeft size={16} />Back to login</Link><div className="mt-7 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Mail /></div><h1 className="mt-5 text-2xl font-bold text-slate-900">Forgot your password?</h1><p className="mt-2 text-sm leading-6 text-slate-500">Enter your account email. If it is registered, we’ll send a one-time reset link that expires in 30 minutes.</p><form onSubmit={handleSubmit} className="mt-6 space-y-4"><label htmlFor="reset-email" className="block text-sm font-semibold text-slate-700">Email address</label><input id="reset-email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="h-12 w-full rounded-xl border border-slate-200 px-4 text-sm focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-50" placeholder="you@example.com"/><button disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{loading && <LoaderCircle size={17} className="animate-spin" />}{submitted ? "Send another link" : "Send reset link"}</button></form></section></main>;
}