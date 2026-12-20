
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  LogOut,
  Bike,
  MapPin,
  Phone,
  User,
  ShieldCheck,
  Loader2,
} from "lucide-react";

const API_URL = (
  import.meta.env.VITE_BASIC_URL || ""
).replace(/\/$/, "");

export default function ApplicationStatus() {
  const navigate = useNavigate();

  const [courier, setCourier] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("courierProfile") || "null"
      );
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // ==========================================
  // FETCH LATEST APPLICATION
  // ==========================================

  const fetchApplication = useCallback(async (isRefresh = false) => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    if (!API_URL) {
      setError("Backend API URL is not configured.");
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await fetch(
        `${API_URL}/couriers/my-application`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("courierUser");
        localStorage.removeItem("courierProfile");

        navigate("/login", { replace: true });
        return;
      }

      if (response.status === 404) {
        localStorage.removeItem("courierProfile");

        navigate("/apply", { replace: true });
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load application status."
        );
      }

      const latestCourier = data.courier || null;

      if (!latestCourier) {
        throw new Error(
          "Courier application details were not returned."
        );
      }

      setCourier(latestCourier);

      localStorage.setItem(
        "courierProfile",
        JSON.stringify(latestCourier)
      );

      // If approved, allow the courier to open the dashboard.
      if (
        latestCourier.verificationStatus === "verified" &&
        latestCourier.isActive === true &&
        latestCourier.status !== "suspended"
      ) {
        navigate("/", { replace: true });
        return;
      }

    } catch (err) {
      console.error(
        "Application status error:",
        err
      );

      setError(
        err.message ||
        "Unable to fetch application status."
      );

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [navigate]);

  // ==========================================
  // INITIAL FETCH
  // ==========================================

  useEffect(() => {
    fetchApplication();
  }, [fetchApplication]);

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("courierUser");
    localStorage.removeItem("courierProfile");

    navigate("/login", { replace: true });
  };

  // ==========================================
  // STATUS CONFIGURATION
  // ==========================================

  const getStatusDetails = () => {
    const status = courier?.verificationStatus?.toLowerCase();

    if (
      status === "verified" &&
      courier?.isActive === true &&
      courier?.status !== "suspended"
    ) {
      return {
        title: "Application approved",
        description:
          "Congratulations! Your Courier application has been approved.",
        color: "success",
        Icon: CheckCircle2,
        badge: "Approved",
      };
    }

    if (
      status === "rejected"
    ) {
      return {
        title: "Application rejected",
        description:
          courier?.rejectionReason ||
          "Your application was not approved. Please contact OdiKart support for further information.",
        color: "error",
        Icon: XCircle,
        badge: "Rejected",
      };
    }

    if (
      status === "suspended" ||
      courier?.status === "suspended" ||
      courier?.isActive === false
    ) {
      return {
        title: "Account suspended",
        description:
          courier?.rejectionReason ||
          "Your Courier account is currently suspended. Please contact OdiKart support.",
        color: "warning",
        Icon: AlertTriangle,
        badge: "Suspended",
      };
    }

    return {
      title: "Application under review",
      description:
        "Your application has been submitted successfully. Our admin team is reviewing your details.",
      color: "warning",
      Icon: Clock,
      badge: "Pending",
    };
  };

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-200">

        <div className="text-center">
          <Loader2
            size={40}
            className="mx-auto animate-spin text-primary"
          />

          <p className="mt-4 font-medium">
            Loading application status...
          </p>
        </div>

      </div>
    );
  }

  const statusInfo = getStatusDetails();
  const StatusIcon = statusInfo.Icon;

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="min-h-screen bg-base-200 px-4 py-8">

      <div className="mx-auto max-w-2xl">

        {/* HEADER */}
        <div className="mb-6 flex items-center justify-between">

          <div>
            <h1 className="text-2xl font-bold">
              Application Status
            </h1>

            <p className="mt-1 text-sm text-base-content/60">
              Track your OdiKart Courier application.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Logout
          </button>

        </div>

        {/* ERROR */}
        {error && (
          <div className="alert alert-error mb-5">
            <AlertTriangle size={18} />

            <span>{error}</span>

            <button
              type="button"
              className="btn btn-sm"
              onClick={() => fetchApplication(true)}
              disabled={refreshing}
            >
              Retry
            </button>
          </div>
        )}

        {/* STATUS CARD */}
        <div className="card mb-5 bg-base-100 shadow-xl">

          <div className="card-body items-center text-center">

            <div
              className={`rounded-full bg-${statusInfo.color}/10 p-5 text-${statusInfo.color}`}
            >
              <StatusIcon size={46} />
            </div>

            <div
              className={`badge badge-${statusInfo.color} badge-lg mt-2`}
            >
              {statusInfo.badge}
            </div>

            <h2 className="mt-2 text-2xl font-bold">
              {statusInfo.title}
            </h2>

            <p className="max-w-md text-sm text-base-content/60">
              {statusInfo.description}
            </p>

            <button
              type="button"
              onClick={() => fetchApplication(true)}
              disabled={refreshing}
              className="btn btn-primary mt-4"
            >
              {refreshing ? (
                <>
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                  Refreshing...
                </>
              ) : (
                <>
                  <RefreshCw size={17} />
                  Refresh Status
                </>
              )}
            </button>

          </div>
        </div>

        {/* APPLICATION DETAILS */}
        {courier && (
          <div className="card bg-base-100 shadow-lg">

            <div className="card-body">

              <h3 className="mb-3 text-lg font-bold">
                Application Details
              </h3>

              <div className="space-y-4">

                {/* NAME */}
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-3 text-primary">
                    <User size={20} />
                  </div>

                  <div>
                    <p className="text-xs text-base-content/50">
                      Full name
                    </p>

                    <p className="font-semibold">
                      {courier.name || "Not available"}
                    </p>
                  </div>
                </div>

                {/* PHONE */}
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-3 text-primary">
                    <Phone size={20} />
                  </div>

                  <div>
                    <p className="text-xs text-base-content/50">
                      Mobile number
                    </p>

                    <p className="font-semibold">
                      {courier.phone || "Not available"}
                    </p>
                  </div>
                </div>

                {/* VEHICLE */}
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-3 text-primary">
                    <Bike size={20} />
                  </div>

                  <div>
                    <p className="text-xs text-base-content/50">
                      Vehicle
                    </p>

                    <p className="font-semibold">
                      {courier.vehicleType || "Not available"}
                    </p>

                    {courier.vehicleNumber && (
                      <p className="text-sm text-base-content/60">
                        {courier.vehicleNumber}
                      </p>
                    )}
                  </div>
                </div>

                {/* SERVICE AREAS */}
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-primary/10 p-3 text-primary">
                    <MapPin size={20} />
                  </div>

                  <div>
                    <p className="text-xs text-base-content/50">
                      Service areas
                    </p>

                    <div className="mt-1 flex flex-wrap gap-2">
                      {courier.serviceAreas?.length > 0 ? (
                        courier.serviceAreas.map((area, index) => (
                          <span
                            key={`${area}-${index}`}
                            className="badge badge-outline"
                          >
                            {area}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm">
                          Not specified
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* VERIFICATION */}
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-3 text-primary">
                    <ShieldCheck size={20} />
                  </div>

                  <div>
                    <p className="text-xs text-base-content/50">
                      Verification status
                    </p>

                    <p className="font-semibold capitalize">
                      {courier.verificationStatus || "Pending"}
                    </p>
                  </div>
                </div>

              </div>

              <div className="divider"></div>

              <div className="flex justify-between gap-3 text-xs text-base-content/50">
                <span>Application ID</span>

                <span className="break-all text-right">
                  {courier.id || courier._id || "Not available"}
                </span>
              </div>

              {courier.createdAt && (
                <div className="mt-2 flex justify-between text-xs text-base-content/50">
                  <span>Submitted on</span>

                  <span>
                    {new Date(
                      courier.createdAt
                    ).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              )}

            </div>
          </div>
        )}

        {/* FOOTER */}
        <p className="mt-6 text-center text-xs text-base-content/50">
          OdiKart Courier Partner Support
        </p>

      </div>
    </div>
  );
}
