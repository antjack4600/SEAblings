// Client-side Firebase initialisation for the SEAblings Only web app.
// Exposes getFirebaseApp(), a lazily-created singleton FirebaseApp, so client modules share
// one instance across hot reloads. Config comes from NEXT_PUBLIC_* env vars (API key, auth
// domain, project id) and is safe to expose in the browser bundle — these are not secrets.
// Only the web SDK is used here: no admin SDK and no server-side token verification.
// src/firebase.ts
import { initializeApp, type FirebaseApp } from "firebase/app";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
};

let app: FirebaseApp | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (!app) {
    app = initializeApp(firebaseConfig);
  }
  return app;
}
