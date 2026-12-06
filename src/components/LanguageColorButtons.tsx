// src/components/LanguageColorButtons.tsx — fixed top-right language + color controls.
// Rendered once in the root layout so the two buttons appear on every page. Both buttons
// share identical dimensions and sit in the top-right corner. The language button shows
// the active flag and opens a native <select> overlay (fast switch, no page reload); the
// color button toggles dark/light appearance via useMode(). Preferences persist (language
// in sea_blings_lang, mode in sea_blings_mode).
"use client";

import { useId } from "react";
import { useLanguageStore } from "@/i18n/store";
import { LANGUAGES } from "@/i18n/config";
import { useMode } from "@/hooks/useMode";

export default function LanguageColorButtons() {
  const { lang, setLanguage } = useLanguageStore();
  const { mode, toggleMode } = useMode();
  const selectId = useId();
  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
  const isDark = mode !== "light";

  return (
    <div className="lang-color-btns" aria-label="Display controls">
      <div className="lang-btn-wrap">
        <label className="sr-only" htmlFor={selectId}>Change language</label>
        <span className="lang-btn-flag" aria-hidden="true">{current.flag}</span>
        <select
          id={selectId}
          className="lang-btn-select"
          value={lang}
          onChange={(e) => setLanguage(e.target.value)}
          aria-label="Change language"
          title="Language"
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.flag} {l.label}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        className="color-btn"
        onClick={toggleMode}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        aria-pressed={!isDark}
        title={isDark ? "Light mode" : "Dark mode"}
      >
        <span aria-hidden="true" className="color-btn-icon">{isDark ? "☀" : "●"}</span>
      </button>
    </div>
  );
}
