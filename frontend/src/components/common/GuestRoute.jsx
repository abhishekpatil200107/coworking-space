import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function GuestRoute() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Outlet />;

  const destination =
    user?.role === "ADMIN"
      ? "/admin"
      : user?.role === "SPACE_OWNER"
        ? "/owner"
        : "/dashboard";

  return <Navigate to={destination} replace />;
}

export default GuestRoute;
