import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { toast } from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function GoogleSignInButton({ role = "USER", requireTerms = false, termsAccepted = true }) {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  if (requireTerms && !termsAccepted) {
    return <button type="button" disabled title="Accept the terms before continuing" className="flex h-12 w-full cursor-not-allowed items-center justify-center gap-3 rounded-xl border border-slate-200 bg-slate-100 text-sm font-semibold text-slate-400"><span className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-300 text-sm font-bold">G</span>Accept terms to continue with Google</button>;
  }

  const completeGoogleLogin = async (response) => {
    if (!response?.credential) {
      toast.error("Google did not return a sign-in credential.");
      return;
    }
    try {
      const data = await loginWithGoogle(response.credential, role);
      toast.success("Signed in with Google.");
      const target = data.user.role === "ADMIN" ? "/admin" : data.user.role === "SPACE_OWNER" ? "/owner" : "/dashboard";
      navigate(target, { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Google sign-in failed. Please try again.");
    }
  };

  if (!clientId) {
    return <button type="button" onClick={() => toast.error("Google sign-in needs VITE_GOOGLE_CLIENT_ID in the frontend and GOOGLE_CLIENT_ID in the backend.")} className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50"><span className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 text-sm font-bold text-slate-600">G</span>Continue with Google</button>;
  }

  return <div className="flex min-h-12 w-full justify-center overflow-hidden rounded-xl"><GoogleOAuthProvider clientId={clientId}><GoogleLogin onSuccess={completeGoogleLogin} onError={() => toast.error("Google sign-in was cancelled or could not start.")} text="continue_with" shape="rectangular" width="350" /></GoogleOAuthProvider></div>;
}