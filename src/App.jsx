
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CourierApplication from "./pages/CourierApplication";
import ApplicationStatus from "./pages/ApplicationStatus";

import DashboardLayout from "./layouts/DashboardLayout";
import PrivacyPolicy from "./pages/PrivacyPolicy";
// ==========================================
// AUTHENTICATION GUARD
// ==========================================

function AuthGuard({ children }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// ==========================================
// DASHBOARD ACCESS GUARD
// ==========================================

function DashboardGuard({ children }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const courierProfile = JSON.parse(
    localStorage.getItem("courierProfile") || "null"
  );

  if (
    !courierProfile ||
    courierProfile.verificationStatus !== "verified" ||
    courierProfile.isActive !== true ||
    courierProfile.status === "suspended"
  ) {
    return (
      <Navigate
        to={
          courierProfile
            ? "/application-status"
            : "/apply"
        }
        replace
      />
    );
  }

  return children;
}

// ==========================================
// APP
// ==========================================

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* LOGIN */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* COURIER APPLICATION */}
        <Route
          path="/apply"
          element={
            <AuthGuard>
              <CourierApplication />
            </AuthGuard>
          }
        />

        {/* APPLICATION STATUS */}
        <Route
          path="/application-status"
          element={
            <AuthGuard>
              <ApplicationStatus />
            </AuthGuard>
          }
        />
<Route
  path="/courier-privacy-policy"
  element={<PrivacyPolicy />}
/>
        {/* DASHBOARD */}
        <Route
          path="/"
          element={
            <DashboardGuard>
              <DashboardLayout>
                <Dashboard />
              </DashboardLayout>
            </DashboardGuard>
          }
        />

        {/* UNKNOWN ROUTES */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}
