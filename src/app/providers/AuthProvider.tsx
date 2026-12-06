// src/app/providers/AuthProvider.tsx
"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { getFirebaseAuth } from "@/firebase";
import type { User } from "@/lib/types";

interface AuthContextValue {
  user: User | null;
  // True until Firebase has restored any persisted session. Pages gate on this to avoid
  // flashing the sign-in form on every reload/restart when the user is already signed in.
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue>({ user: null, loading: true });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = getFirebaseAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(
        u
          ? { uid: u.uid, email: u.email, displayName: u.displayName, photoURL: u.photoURL ?? null }
          : null,
      );
      // First callback means Firebase has read the persisted session (signed in or not).
      setLoading(false);
    });
    return unsub;
  }, []);

  return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
