// Client-side Firebase initialisation for the SEAblings Only web app.
// Exposes getFirebaseApp() (singleton FirebaseApp) and getFirebaseAuth() (singleton Auth).
// Auth is initialised with explicit browserLocalPersistence so a signed-in session survives
// page reloads, new tabs, and desktop-app restarts (the user signs in once). getFirebaseAuth()
// falls back to getAuth() when the Auth instance was already created (e.g. hot reload),
// and uses getApps()/getApp() so HMR does not create a duplicate FirebaseApp.
// Config comes from NEXT_PUBLIC_* env vars (public browser config, not secrets).
// Only the web SDK is used here: no admin SDK and no server-side token verification.
// src/firebase.ts
import { initializeApp, getApp, getApps, type FirebaseApp } from "firebase/app";
import {
  browserLocalPersistence,
  getAuth,
  initializeAuth,
  type Auth,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (!app) {
    app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  }
  return app;
}

// Single Auth instance for the whole client. Explicit local persistence keeps the user
// signed in across reloads/restarts until they sign out.
export function getFirebaseAuth(): Auth {
  if (auth) return auth;
  const firebaseApp = getFirebaseApp();
  try {
    auth = initializeAuth(firebaseApp, { persistence: browserLocalPersistence });
  } catch {
    // Auth was already initialised (hot reload or another call path); reuse it.
    auth = getAuth(firebaseApp);
  }
  return auth;
}
