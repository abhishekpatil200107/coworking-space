import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

function PublicLayout() {
  const location = useLocation();
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <div key={`${location.pathname}${location.search}`} className="page-route-enter flex-1">
        <Outlet />
      </div>

      <Footer />
    </div>
  );
}

export default PublicLayout;
