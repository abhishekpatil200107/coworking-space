import { BrowserRouter, Routes, Route } from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";

import Home from "./pages/public/Home";
import Spaces from "./pages/public/Spaces";
import SpaceDetails from "./pages/public/SpaceDetails";
import About from "./pages/public/About";
import Contact from "./pages/public/Contact";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import UserDashboard from "./pages/user/UserDashboard";
import MyBookings from "./pages/user/MyBookings";
import SmartMatching from "./pages/user/SmartMatching";

import ProtectedRoute from "./components/common/ProtectedRoute";

import OwnerDashboard from "./pages/owner/OwnerDashboard";
import OwnerSpaces from "./pages/owner/OwnerSpaces";
import CreateWorkspace from "./pages/owner/CreateWorkspace";
import OwnerBookings from "./pages/owner/OwnerBookings";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminWorkspaces from "./pages/admin/AdminWorkspaces";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* =================================
            PUBLIC ROUTES
        ================================== */}
        <Route element={<PublicLayout />}>

          <Route path="/" element={<Home />} />

          <Route
            path="/spaces"
            element={<Spaces />}
          />

          <Route
            path="/spaces/:id"
            element={<SpaceDetails />}
          />

          <Route
            path="/about"
            element={<About />}
          />

          <Route
            path="/contact"
            element={<Contact />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

        </Route>

        {/* =================================
            USER ROUTES
        ================================== */}
        <Route
          element={
            <ProtectedRoute allowedRoles={["USER"]} />
          }
        >
          <Route
            path="/dashboard"
            element={<UserDashboard />}
          />

          <Route
            path="/dashboard/bookings"
            element={<MyBookings />} />

          <Route
            path="/dashboard/smart-matching"
            element={<SmartMatching />}
          />
        </Route>

        {/* =================================
            SPACE OWNER ROUTES
        ================================== */}
        <Route
          element={
            <ProtectedRoute allowedRoles={["SPACE_OWNER"]} />
          }
        >
          <Route
            path="/owner"
            element={<OwnerDashboard />}
          />

          <Route
            path="/owner/spaces"
            element={<OwnerSpaces />}
          />

          <Route
            path="/owner/spaces/new"
            element={<CreateWorkspace />}
          />

          <Route
            path="/owner/bookings"
            element={<OwnerBookings />}
          />
        </Route>

        {/* =================================
            ADMIN ROUTES
        ================================== */}
        <Route
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]} />
          }
        >
          <Route
            path="/admin"
            element={<AdminDashboard />}
          />

          <Route
            path="/admin/workspaces"
            element={<AdminWorkspaces />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;