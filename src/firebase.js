import { initializeApp, getApps, getApp } from "firebase/app";

import { getAuth } from "firebase/auth";

// ==========================================
// FIREBASE CONFIGURATION
// ==========================================

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim(),

  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim(),

  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim(),

  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim(),

  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim(),

  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim(),
};

// ==========================================
// VALIDATE CONFIGURATION
// ==========================================

const requiredFields = ["apiKey", "authDomain", "projectId", "appId"];

const missingFields = requiredFields.filter((field) => !firebaseConfig[field]);

if (missingFields.length > 0) {
  throw new Error(
    `Firebase configuration is incomplete. Missing: ${missingFields.join(", ")}`,
  );
}

// ==========================================
// INITIALIZE FIREBASE APP
// ==========================================

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// ==========================================
// INITIALIZE FIREBASE AUTH
// ==========================================

export const auth = getAuth(app);

// ==========================================
// DEBUG INFORMATION
// ==========================================

if (import.meta.env.DEV) {
  console.log("Firebase initialized successfully:", {
    appName: app.name,
    projectId: firebaseConfig.projectId,
    authDomain: firebaseConfig.authDomain,
  });
}

// ==========================================
// EXPORT FIREBASE APP
// ==========================================

export default app;
