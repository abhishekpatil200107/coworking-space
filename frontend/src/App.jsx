import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

const PublicLayout = lazy(() => import("./layouts/PublicLayout"));
const Home = lazy(() => import("./pages/public/Home"));
const Spaces = lazy(() => import("./pages/public/Spaces"));
const SpaceDetails = lazy(() => import("./pages/public/SpaceDetails"));
const Login = lazy(() => import("./pages/auth/Login"));
const Register = lazy(() => import("./pages/auth/Register"));
const ForgotPassword = lazy(() => import("./pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/auth/ResetPassword"));
const Notifications = lazy(() => import("./pages/Notifications"));
const DashboardLayout = lazy(() => import("./layouts/DashboardLayout"));
const UserDashboard = lazy(() => import("./pages/user/UserDashboard"));
const MyBookings = lazy(() => import("./pages/user/MyBookings"));
const UserInquiries = lazy(() => import("./pages/user/UserInquiries"));
const SmartMatching = lazy(() => import("./pages/user/SmartMatching"));
const UserMeetings = lazy(() => import("./pages/user/UserMeetings"));
const TeamMatching = lazy(() => import("./pages/user/TeamMatching"));
const Favorites = lazy(() => import("./pages/user/Favorites"));
const ProtectedRoute = lazy(() => import("./components/common/ProtectedRoute"));
const GuestRoute = lazy(() => import("./components/common/GuestRoute"));
const OwnerDashboard = lazy(() => import("./pages/owner/OwnerDashboard"));
const OwnerSpaces = lazy(() => import("./pages/owner/OwnerSpaces"));
const CreateWorkspace = lazy(() => import("./pages/owner/CreateWorkspace"));
const OwnerBookings = lazy(() => import("./pages/owner/OwnerBookings"));
const OwnerInquiries = lazy(() => import("./pages/owner/OwnerInquiries"));
const OwnerAvailability = lazy(() => import("./pages/owner/OwnerAvailability"));
const OwnerMeetings = lazy(() => import("./pages/owner/OwnerMeetings"));
const OwnerAnalytics = lazy(() => import("./pages/owner/OwnerAnalytics"));
const EditWorkspace = lazy(() => import("./pages/owner/EditWorkspace"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminWorkspaces = lazy(() => import("./pages/admin/AdminWorkspaces"));
const AdminAnalytics = lazy(() => import("./pages/admin/AdminAnalytics"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminBookings = lazy(() => import("./pages/admin/AdminBookings"));

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-sm font-medium text-slate-500">Loading SmartSpace…</div>}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/spaces" element={<Spaces />} />
            <Route path="/spaces/:id" element={<SpaceDetails />} />
            <Route path="/about" element={<Navigate to="/#about" replace />} />
            <Route path="/contact" element={<Navigate to="/#contact" replace />} />
            <Route element={<GuestRoute />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={["USER", "SPACE_OWNER", "ADMIN"]} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/notifications" element={<Notifications />} />
            </Route>
          </Route>
          <Route element={<ProtectedRoute allowedRoles={["USER"]} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<UserDashboard />} />
              <Route path="/dashboard/bookings" element={<MyBookings />} />
              <Route path="/dashboard/inquiries" element={<UserInquiries />} />
              <Route path="/dashboard/smart-matching" element={<SmartMatching />} />
              <Route path="/dashboard/meetings" element={<UserMeetings />} />
              <Route path="/dashboard/teams" element={<TeamMatching />} />
              <Route path="/dashboard/favorites" element={<Favorites />} />
            </Route>
          </Route>
          <Route element={<ProtectedRoute allowedRoles={["SPACE_OWNER"]} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/owner" element={<OwnerDashboard />} />
              <Route path="/owner/spaces" element={<OwnerSpaces />} />
              <Route path="/owner/spaces/:id" element={<SpaceDetails />} />
              <Route path="/owner/spaces/new" element={<CreateWorkspace />} />
              <Route path="/owner/spaces/edit/:id" element={<EditWorkspace />} />
              <Route path="/owner/bookings" element={<OwnerBookings />} />
              <Route path="/owner/inquiries" element={<OwnerInquiries />} />
              <Route path="/owner/availability" element={<OwnerAvailability />} />
              <Route path="/owner/meetings" element={<OwnerMeetings />} />
              <Route path="/owner/analytics" element={<OwnerAnalytics />} />
            </Route>
          </Route>
          <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/workspaces" element={<AdminWorkspaces />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/bookings" element={<AdminBookings />} />
              <Route path="/admin/workspaces/:id" element={<SpaceDetails />} />
              <Route path="/admin/analytics" element={<AdminAnalytics />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
