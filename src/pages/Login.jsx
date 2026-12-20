
import { useState, useRef, useEffect } from "react";

import {
  Phone,
  ShieldCheck,
  Truck,
  RefreshCw,
} from "lucide-react";

import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
} from "firebase/auth";

import { auth } from "../firebase";

export default function Login() {
  // ==========================================
  // STATE
  // ==========================================

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmation, setConfirmation] = useState(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  // Forces React to create a fresh reCAPTCHA DOM element
  const [recaptchaKey, setRecaptchaKey] = useState(0);

  // ==========================================
  // REFERENCES
  // ==========================================

  const recaptchaVerifierRef = useRef(null);
  const recaptchaWidgetIdRef = useRef(null);

  const requestInProgressRef = useRef(false);
  const mountedRef = useRef(true);

  // ==========================================
  // MESSAGE HANDLER
  // ==========================================

  const showMessage = (text, type = "info") => {
    if (!mountedRef.current) return;

    setMessage(text);
    setMessageType(type);
  };

  // ==========================================
  // GET RECAPTCHA CONTAINER
  // ==========================================

  const getRecaptchaContainer = () => {
    const container = document.getElementById(
      "recaptcha-container"
    );

    if (!container) {
      throw new Error(
        "reCAPTCHA container was not found."
      );
    }

    return container;
  };

  // ==========================================
  // DESTROY RECAPTCHA
  // ==========================================

  const destroyRecaptcha = () => {
    const verifier = recaptchaVerifierRef.current;

    try {
      if (verifier) {
        verifier.clear();
      }
    } catch (error) {
      console.warn(
        "reCAPTCHA cleanup error:",
        error
      );
    }

    recaptchaVerifierRef.current = null;
    recaptchaWidgetIdRef.current = null;

    // IMPORTANT:
    // Replace the old DOM element with a new one.
    // Do not reuse the previous reCAPTCHA element.
    if (mountedRef.current) {
      setRecaptchaKey((previous) => previous + 1);
    }

    console.log("reCAPTCHA verifier destroyed");
  };

  // ==========================================
  // SETUP OR REUSE RECAPTCHA
  // ==========================================

  const setupRecaptcha = async () => {
    const container = getRecaptchaContainer();

    // Reuse the existing verifier when it is valid
    if (
      recaptchaVerifierRef.current &&
      recaptchaWidgetIdRef.current !== null &&
      recaptchaWidgetIdRef.current !== undefined
    ) {
      if (container.firstElementChild) {
        console.log(
          "Reusing existing reCAPTCHA:",
          recaptchaWidgetIdRef.current
        );

        return recaptchaVerifierRef.current;
      }

      console.warn(
        "Existing reCAPTCHA container is stale."
      );

      destroyRecaptcha();

      throw new Error(
        "reCAPTCHA was reset. Please try sending OTP again."
      );
    }

    // Create a fresh verifier
    const verifier = new RecaptchaVerifier(
      auth,
      "recaptcha-container",
      {
        size: "invisible",

        callback: () => {
          console.log(
            "reCAPTCHA verification completed"
          );
        },

        "expired-callback": () => {
          console.warn(
            "reCAPTCHA verification expired"
          );

          showMessage(
            "reCAPTCHA expired. Please request OTP again.",
            "error"
          );
        },

        "error-callback": () => {
          console.error(
            "reCAPTCHA verification failed"
          );
        },
      }
    );

    recaptchaVerifierRef.current = verifier;

    try {
      // Explicitly render and save widget ID
      const widgetId = await verifier.render();

      if (!mountedRef.current) {
        verifier.clear();
        return null;
      }

      recaptchaWidgetIdRef.current = widgetId;

      console.log(
        "New reCAPTCHA initialized:",
        widgetId
      );

      return verifier;

    } catch (error) {
      console.error(
        "reCAPTCHA render error:",
        error
      );

      try {
        verifier.clear();
      } catch {}

      recaptchaVerifierRef.current = null;
      recaptchaWidgetIdRef.current = null;

      throw error;
    }
  };

  // ==========================================
  // RESET RECAPTCHA
  // ==========================================

  const resetRecaptcha = () => {
    const widgetId = recaptchaWidgetIdRef.current;

    if (
      widgetId === null ||
      widgetId === undefined
    ) {
      return;
    }

    try {
      if (
        window.grecaptcha &&
        typeof window.grecaptcha.reset === "function"
      ) {
        window.grecaptcha.reset(widgetId);

        console.log(
          "reCAPTCHA reset:",
          widgetId
        );
      }
    } catch (error) {
      console.warn(
        "reCAPTCHA reset failed:",
        error
      );

      destroyRecaptcha();
    }
  };

  // ==========================================
  // DETECT RECAPTCHA LIFECYCLE ERRORS
  // ==========================================

  const isRecaptchaLifecycleError = (error) => {
    const errorMessage = String(
      error?.message || ""
    ).toLowerCase();

    return (
      errorMessage.includes("already been rendered") ||
      errorMessage.includes("client element has been removed") ||
      errorMessage.includes("client has been removed")
    );
  };

  // ==========================================
  // WAIT FOR NEW DOM CONTAINER
  // ==========================================

  const waitForNewRecaptchaContainer = async (
    oldContainer
  ) => {
    // Allow React to commit the new keyed element.
    for (let attempt = 0; attempt < 20; attempt++) {
      await new Promise((resolve) => {
        requestAnimationFrame(resolve);
      });

      const newContainer = document.getElementById(
        "recaptcha-container"
      );

      if (
        newContainer &&
        newContainer !== oldContainer
      ) {
        return newContainer;
      }
    }

    throw new Error(
      "Unable to create a fresh reCAPTCHA container."
    );
  };

  // ==========================================
  // RECREATE RECAPTCHA
  // ==========================================

  const recreateRecaptcha = async () => {
    console.log(
      "Recreating Firebase reCAPTCHA..."
    );

    const oldContainer = document.getElementById(
      "recaptcha-container"
    );

    destroyRecaptcha();

    await waitForNewRecaptchaContainer(
      oldContainer
    );

    return setupRecaptcha();
  };

  // ==========================================
  // COMPONENT LIFECYCLE
  // ==========================================

  useEffect(() => {
    mountedRef.current = true;

    console.log("Courier Login mounted");

    return () => {
      mountedRef.current = false;

      const verifier = recaptchaVerifierRef.current;

      try {
        if (verifier) {
          verifier.clear();
        }
      } catch (error) {
        console.warn(
          "Unmount cleanup error:",
          error
        );
      }

      recaptchaVerifierRef.current = null;
      recaptchaWidgetIdRef.current = null;

      console.log("Courier Login unmounted");
    };
  }, []);

  // ==========================================
  // SEND / RESEND OTP
  // ==========================================

  const sendOTP = async () => {
    if (requestInProgressRef.current) return;

    if (!/^[6-9]\d{9}$/.test(phone)) {
      showMessage(
        "Enter a valid 10-digit mobile number.",
        "error"
      );

      return;
    }

    requestInProgressRef.current = true;

    try {
      setLoading(true);
      showMessage("");

      const cleanedPhone = `+91${phone}`;

      console.log(
        "Starting Courier OTP request:",
        cleanedPhone
      );

      let verifier = await setupRecaptcha();

      if (!verifier) {
        throw new Error(
          "Unable to initialize reCAPTCHA."
        );
      }

      let confirmationResult;

      try {
        confirmationResult = await signInWithPhoneNumber(
          auth,
          cleanedPhone,
          verifier
        );

      } catch (error) {
        // Retry once only for lifecycle errors
        if (isRecaptchaLifecycleError(error)) {
          console.warn(
            "Stale reCAPTCHA detected. Recreating verifier."
          );

          verifier = await recreateRecaptcha();

          confirmationResult = await signInWithPhoneNumber(
            auth,
            cleanedPhone,
            verifier
          );

        } else {
          throw error;
        }
      }

      if (!mountedRef.current) return;

      setConfirmation(confirmationResult);
      setOtp("");

      showMessage(
        "OTP sent successfully!",
        "success"
      );

      console.log(
        "Courier OTP sent successfully"
      );

    } catch (error) {
      console.error(
        "Courier Send OTP Error:",
        error
      );

      console.error(
        "Firebase error code:",
        error?.code
      );

      // Destroy the old verifier and replace its DOM
      destroyRecaptcha();

      let errorMessage = "Unable to send OTP.";

      switch (error?.code) {
        case "auth/invalid-phone-number":
          errorMessage = "Invalid mobile number.";
          break;

        case "auth/invalid-app-credential":
          errorMessage =
            "Firebase verification failed. Please try again.";
          break;

        case "auth/captcha-check-failed":
          errorMessage =
            "reCAPTCHA verification failed. Please try again.";
          break;

        case "auth/app-not-authorized":
          errorMessage =
            "This website is not authorized in Firebase.";
          break;

        case "auth/too-many-requests":
          errorMessage =
            "Too many OTP attempts. Please try again later.";
          break;

        case "auth/quota-exceeded":
          errorMessage =
            "Firebase SMS quota exceeded.";
          break;

        case "auth/network-request-failed":
          errorMessage =
            "Check your internet connection.";
          break;

        default:
          errorMessage =
            error?.message || errorMessage;
      }

      showMessage(errorMessage, "error");

    } finally {
      requestInProgressRef.current = false;

      if (mountedRef.current) {
        setLoading(false);
      }
    }
  };

  // ==========================================
  // VERIFY OTP AND BACKEND LOGIN
  // ==========================================

  const verifyOTP = async () => {
    if (requestInProgressRef.current) return;

    if (!confirmation || !/^\d{6}$/.test(otp)) {
      showMessage(
        "Please enter a valid 6-digit OTP.",
        "error"
      );

      return;
    }

    requestInProgressRef.current = true;

    try {
      setLoading(true);
      showMessage("");

      // 1. Verify Firebase OTP
      const result = await confirmation.confirm(otp);

      // 2. Get Firebase ID token
      const firebaseToken = await result.user.getIdToken(true);

      // 3. Get backend API URL
      const apiUrl = import.meta.env.VITE_BASIC_URL;

      if (!apiUrl) {
        throw new Error(
          "API URL is not configured in .env."
        );
      }

      // 4. Login through Courier application
      const response = await fetch(
        `${apiUrl.replace(/\/$/, "")}/auth/firebase-phone-login`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${firebaseToken}`,
          },

          body: JSON.stringify({
            app: "courier",
          }),
        }
      );

      const responseText = await response.text();

      let data = {};

      try {
        data = responseText
          ? JSON.parse(responseText)
          : {};

      } catch {
        throw new Error(
          "Backend returned an invalid response."
        );
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
          `Login failed. Status: ${response.status}`
        );
      }

      // 5. Extract backend JWT
      const token =
        data.accessToken ||
        data.token ||
        data.data?.accessToken ||
        data.data?.token;

      if (!token) {
        throw new Error(
          "Backend did not return an access token."
        );
      }

      // 6. Save authentication details
      localStorage.setItem("token", token);

      localStorage.setItem(
        "courierUser",
        JSON.stringify(data.user || {})
      );

      // 7. Save Courier profile
      const courier = data.courier || null;

      if (courier) {
        localStorage.setItem(
          "courierProfile",
          JSON.stringify(courier)
        );

      } else {
        localStorage.removeItem("courierProfile");
      }

      showMessage(
        "Phone verified successfully!",
        "success"
      );

      // 8. Navigate according to Courier status
      if (
        data.requiresCourierApplication ||
        !courier
      ) {
        window.location.href = "/apply";
        return;
      }

      const isApproved =
        courier.verificationStatus === "verified" &&
        courier.isActive === true &&
        courier.status !== "suspended";

      if (isApproved) {
        window.location.href = "/";
        return;
      }

      // Pending / rejected / suspended
      window.location.href = "/application-status";

    } catch (error) {
      console.error(
        "OTP verification/login error:",
        error
      );

      showMessage(
        error.message ||
        "OTP verification failed. Please try again.",
        "error"
      );

    } finally {
      requestInProgressRef.current = false;

      if (mountedRef.current) {
        setLoading(false);
      }
    }
  };

  // ==========================================
  // CHANGE MOBILE NUMBER
  // ==========================================

  const changeNumber = async () => {
    if (requestInProgressRef.current) return;

    const oldContainer = document.getElementById(
      "recaptcha-container"
    );

    destroyRecaptcha();

    setConfirmation(null);
    setOtp("");
    showMessage("");

    try {
      await waitForNewRecaptchaContainer(
        oldContainer
      );

      console.log(
        "Fresh reCAPTCHA container ready for next request."
      );

    } catch (error) {
      console.error(
        "Container replacement error:",
        error
      );

      showMessage(
        "Please refresh the page and try again.",
        "error"
      );
    }
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const logout = () => {
    if (requestInProgressRef.current) return;

    destroyRecaptcha();

    localStorage.removeItem("token");
    localStorage.removeItem("courierUser");
    localStorage.removeItem("courierProfile");

    window.location.href = "/login";
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 p-4">

      <div className="card w-full max-w-md bg-base-100 shadow-xl">

        <div className="card-body gap-5">

          {/* LOGO */}
          <div className="text-center">

            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-content">
              <Truck size={32} />
            </div>

            <h1 className="text-2xl font-bold">
              OdiKart Delivery
            </h1>

            <p className="mt-2 text-base-content/60">
              Sign in to your courier account
            </p>

          </div>

          {/* PHONE NUMBER */}
          <div>

            <label className="label font-medium">
              Mobile number
            </label>

            <div className="input input-bordered flex items-center gap-2">

              <Phone size={18} />

              <span>+91</span>

              <input
                type="tel"
                className="grow"
                placeholder="Enter mobile number"
                maxLength={10}
                value={phone}
                onChange={(e) =>
                  setPhone(
                    e.target.value.replace(/\D/g, "")
                  )
                }
                disabled={!!confirmation || loading}
              />

            </div>

          </div>

          {/* OTP INPUT */}
          {confirmation && (
            <div>

              <label className="label font-medium">
                Verification OTP
              </label>

              <div className="input input-bordered flex items-center gap-2">

                <ShieldCheck size={18} />

                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter 6-digit OTP"
                  className="grow"
                  value={otp}
                  onChange={(e) =>
                    setOtp(
                      e.target.value.replace(/\D/g, "")
                    )
                  }
                  disabled={loading}
                />

              </div>

              {/* CHANGE NUMBER */}
              <button
                type="button"
                className="btn btn-ghost btn-sm mt-2"
                onClick={changeNumber}
                disabled={loading}
              >
                Change mobile number
              </button>

              {/* RESEND OTP */}
              <button
                type="button"
                className="btn btn-ghost btn-sm mt-2 ml-2"
                onClick={sendOTP}
                disabled={loading}
              >
                <RefreshCw size={14} />
                Resend OTP
              </button>

            </div>
          )}

          {/* STATUS MESSAGE */}
          {message && (
            <div
              className={`alert ${
                messageType === "error"
                  ? "alert-error"
                  : messageType === "success"
                    ? "alert-success"
                    : "alert-info"
              }`}
            >
              <span className="text-sm">
                {message}
              </span>
            </div>
          )}

          {/* FIREBASE RECAPTCHA */}
          <div
            key={recaptchaKey}
            id="recaptcha-container"
          ></div>

          {/* MAIN ACTION */}
          <button
            type="button"
            className="btn btn-primary w-full"
            onClick={
              confirmation
                ? verifyOTP
                : sendOTP
            }
            disabled={loading}
          >

            {loading ? (
              <>
                <span className="loading loading-spinner loading-sm"></span>
                Please wait...
              </>
            ) : confirmation ? (
              "Verify & Continue"
            ) : (
              "Send OTP"
            )}

          </button>

          {/* FOOTER */}
          <p className="text-xs text-center text-base-content/50">
            Secure authentication powered by Firebase
          </p>

        </div>
      </div>
    </div>
  );
}
