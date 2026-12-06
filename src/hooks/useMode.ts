// src/hooks/useMode.ts — appearance hook (dark default, user-toggleable).
// Exposes { mode, setMode, toggleMode }. Mode is persisted to localStorage
// (sea_blings_mode) and applied to <html> as the `dark` or `light` class so the
// CSS token sets in globals.css take effect. Dark is the default for first-time
// visitors; the color button can toggle to light and back. "system" resolves to
// the OS preference when applied.
"use client";
import { useCallback, useEffect, useState } from "react";

export type Mode = "dark" | "light" | "system";

const STORAGE_KEY = "sea_blings_mode";

function resolveMode(mode: Mode): "dark" | "light" {
  if (mode === "light") return "light";
  if (mode === "dark") return "dark";
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: light)").matches) {
    return "light";
  }
  return "dark";
}

export function applyMode(mode: Mode) {
  const resolved = resolveMode(mode);
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.classList.toggle("light", resolved === "light");
  root.style.colorScheme = resolved;
}

function readStoredMode(): Mode {
  if (typeof window === "undefined") return "dark";
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    if (v === "light" || v === "dark" || v === "system") return v;
  } catch {
    /* ignore */
  }
  return "dark";
}

export function useMode() {
  const [mode, setModeState] = useState<Mode>("dark");

  useEffect(() => {
    const stored = readStoredMode();
    setModeState(stored);
    applyMode(stored);
  }, []);

  const setMode = useCallback((next: Mode) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
    setModeState(next);
    applyMode(next);
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((prev) => {
      const resolved = resolveMode(prev);
      const next: Mode = resolved === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* ignore */
      }
      applyMode(next);
      return next;
    });
  }, []);

  return { mode, setMode, toggleMode };
}
