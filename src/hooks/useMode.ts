"use client";
import { useEffect, useState } from "react";

export type Mode = "dark" | "light" | "system";

const STORAGE_KEY = "sea_blings_mode";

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
      localStorage.setItem(STORAGE_KEY, "dark");
    } catch {
      /* ignore */
    }
    setModeState("dark");
    apply("dark");
  };

  return { mode, setMode };
}
