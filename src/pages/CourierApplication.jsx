
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Phone,
  Bike,
  MapPin,
  FileText,
  LogOut,
  Send,
  Loader2,
  AlertCircle,
} from "lucide-react";

const API_URL = (
  import.meta.env.VITE_BASIC_URL || ""
).replace(/\/$/, "");

const VEHICLE_TYPES = [
  "Bike",
  "Scooter",
  "Cycle",
  "Auto",
  "Car",
  "Van",
  "Other",
];

export default function CourierApplication() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("courierUser") || "{}"
  );

  const [form, setForm] = useState({
    name: [user.firstName, user.lastName]
      .filter(Boolean)
      .join(" "),
    vehicleType: "Bike",
    vehicleNumber: "",
    serviceAreas: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const phone = user.phone || "";

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!API_URL) {
      setError("Backend API URL is not configured.");
      return;
    }

    if (!form.name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (
      form.vehicleType !== "Cycle" &&
      !form.vehicleNumber.trim()
    ) {
      setError("Please enter your vehicle registration number.");
      return;
    }

    const serviceAreas = form.serviceAreas
      .split(/[,\n]/)
      .map((area) => area.trim())
      .filter(Boolean);

    if (serviceAreas.length > 20) {
      setError("You can enter a maximum of 20 service areas.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/couriers/apply`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: form.name.trim(),
            vehicleType: form.vehicleType,
            vehicleNumber:
              form.vehicleType === "Cycle"
                ? ""
                : form.vehicleNumber.trim().toUpperCase(),
            serviceAreas,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        // If an application already exists, go to its status.
        if (response.status === 409) {
          navigate("/application-status", {
            replace: true,
          });
          return;
        }

        throw new Error(
          data.message || "Unable to submit application."
        );
      }

      if (data.courier) {
        localStorage.setItem(
          "courierProfile",
          JSON.stringify(data.courier)
        );
      }

      navigate("/application-status", {
        replace: true,
      });

    } catch (err) {
      console.error("Courier application error:", err);
      setError(
        err.message || "Something went wrong. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("courierUser");
    localStorage.removeItem("courierProfile");

    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-base-200 px-4 py-8">

      <div className="mx-auto max-w-2xl">

        {/* HEADER */}
        <div className="mb-6 flex items-center justify-between">

          <div>
            <h1 className="text-2xl font-bold">
              Become an OdiKart Courier
            </h1>

            <p className="mt-1 text-sm text-base-content/60">
              Complete your delivery partner application.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-ghost btn-sm"
          >
            <LogOut size={17} />
            Logout
          </button>

        </div>

        {/* FORM CARD */}
        <div className="card bg-base-100 shadow-xl">

          <div className="card-body">

            <div className="mb-2 flex items-center gap-3">

              <div className="rounded-xl bg-primary/10 p-3 text-primary">
                <Bike size={26} />
              </div>

              <div>
                <h2 className="text-lg font-bold">
                  Courier Registration
                </h2>

                <p className="text-sm text-base-content/60">
                  Enter your personal and vehicle details.
                </p>
              </div>

            </div>

            {error && (
              <div className="alert alert-error my-3">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* FULL NAME */}
              <div>
                <label className="label font-medium">
                  Full name
                </label>

                <label className="input input-bordered flex items-center gap-3">
                  <User size={18} className="opacity-60" />

                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    maxLength={100}
                    required
                    className="grow"
                  />
                </label>
              </div>

              {/* PHONE */}
              <div>
                <label className="label font-medium">
                  Verified mobile number
                </label>

                <label className="input input-bordered flex items-center gap-3 bg-base-200">
                  <Phone size={18} className="opacity-60" />

                  <input
                    type="text"
                    value={phone}
                    readOnly
                    className="grow"
                  />

                  <span className="badge badge-success">
                    Verified
                  </span>
                </label>

                <p className="mt-1 text-xs text-base-content/50">
                  Your verified number is linked to your account.
                </p>
              </div>

              {/* VEHICLE TYPE */}
              <div>
                <label className="label font-medium">
                  Vehicle type
                </label>

                <label className="select select-bordered flex items-center gap-3">
                  <Bike size={18} className="opacity-60" />

                  <select
                    name="vehicleType"
                    value={form.vehicleType}
                    onChange={handleChange}
                    className="grow"
                  >
                    {VEHICLE_TYPES.map((vehicle) => (
                      <option
                        key={vehicle}
                        value={vehicle}
                      >
                        {vehicle}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* VEHICLE NUMBER */}
              {form.vehicleType !== "Cycle" && (
                <div>
                  <label className="label font-medium">
                    Vehicle registration number
                  </label>

                  <label className="input input-bordered flex items-center gap-3">
                    <FileText
                      size={18}
                      className="opacity-60"
                    />

                    <input
                      type="text"
                      name="vehicleNumber"
                      value={form.vehicleNumber}
                      onChange={handleChange}
                      placeholder="e.g. OD02AB1234"
                      maxLength={30}
                      required
                      className="grow uppercase"
                    />
                  </label>
                </div>
              )}

              {/* SERVICE AREAS */}
              <div>
                <label className="label font-medium">
                  Service areas
                </label>

                <label className="textarea textarea-bordered flex gap-3">
                  <MapPin
                    size={18}
                    className="mt-1 opacity-60"
                  />

                  <textarea
                    name="serviceAreas"
                    value={form.serviceAreas}
                    onChange={handleChange}
                    placeholder="Bhubaneswar, Patia, Cuttack, Khandagiri"
                    rows={3}
                    className="grow resize-none"
                  />
                </label>

                <p className="mt-1 text-xs text-base-content/50">
                  Separate areas using commas or new lines. Maximum 20 areas.
                </p>
              </div>

              {/* INFORMATION */}
              <div className="rounded-xl bg-info/10 p-4 text-sm">
                <p className="font-semibold">
                  Application verification
                </p>

                <p className="mt-1 text-base-content/70">
                  After submitting, your application will be
                  reviewed by the OdiKart admin team. You can
                  check your application status in this app.
                </p>
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full"
              >
                {loading ? (
                  <>
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />
                    Submitting application...
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    Submit Application
                  </>
                )}
              </button>

            </form>

          </div>
        </div>

        <p className="mt-5 text-center text-xs text-base-content/50">
          OdiKart Courier Partner Registration
        </p>

      </div>
    </div>
  );
}
