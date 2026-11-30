// src/hooks/useMode.ts — appearance hook intentionally locked to dark mode.
// Exposes the same { mode, setMode } shape as a real theme hook, but both the
// initializer and setMode force "dark" and persist sea_blings_mode="dark".
// Non-obvious: Mode still lists "light"/"system" for type compatibility with
// callers, while apply() ignores its argument and always adds `dark` to <html>,
// guaranteeing there is no white background anywhere in the app.
"use client";
import { useEffect, useState } from "react";

export type Mode = "dark" | "light" | "system";

const STORAGE_KEY = "sea_blings_mode";

// The argument is unused: dark is applied regardless of the requested mode.
function apply(_mode?: Mode) {
  const root = document.documentElement;
  root.classList.remove("light");
  root.classList.add("dark");
}

export function useMode() {
  const [mode, setModeState] = useState<Mode>("dark");

  useEffect(() => {
    // Force dark mode for the whole site (no white background).
    try {
      localStorage.setItem(STORAGE_KEY, "dark");
    } catch {
      /* ignore */
    }
    setModeState("dark");
    apply("dark");
  }, []);

  const setMode = (_next: Mode) => {
    try {
      // Persist the forced value so a reload cannot resurrect a light theme.
      localStorage.setItem(STORAGE_KEY, "dark");
    } catch {
      /* ignore */
    }
    setModeState("dark");
    apply("dark");
  };

  return { mode, setMode };
}
