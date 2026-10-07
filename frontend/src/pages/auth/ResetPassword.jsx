import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, KeyRound, LoaderCircle } from "lucide-react";
import { toast } from "react-hot-toast";
import { resetPassword } from "../../services/authService";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!token) return toast.error("This reset link is missing its token. Request a new one.");
    if (password.length < 8) return toast.error("Use at least 8 characters for your new password.");
    if (password !== confirmPassword) return toast.error("The passwords do not match.");

    setLoading(true);
    try {
      const response = await resetPassword(token, password);
      setComplete(true);
      toast.success(response.message || "Password updated.");
    } catch (error) {
      toast.error(error.response?.data?.message || "This reset link may be invalid or expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-[calc(100vh-72px)] items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
        <Link to="/login" replace className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600">
          <ArrowLeft size={16} /> Back to login
        </Link>
        <div className="mt-7 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <KeyRound />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">Set a new password</h1>

        {complete ? (
          <div className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
            Your password has been updated. <Link to="/login" replace className="font-semibold underline">Sign in</Link>.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="new-password" className="mb-2 block text-sm font-semibold text-slate-700">New password</label>
              <div className="relative">
                <input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-200 px-4 pr-12 text-sm focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((shown) => !shown)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  aria-label={showPassword ? "Hide new password" : "Show new password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirm-password" className="mb-2 block text-sm font-semibold text-slate-700">Confirm new password</label>
              <div className="relative">
                <input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-200 px-4 pr-12 text-sm focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-50"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((shown) => !shown)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}
                  aria-pressed={showConfirmPassword}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button disabled={loading || !token} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
              {loading && <LoaderCircle size={17} className="animate-spin" />}
              Update password
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
