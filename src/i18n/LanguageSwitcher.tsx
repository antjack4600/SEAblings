// src/i18n/LanguageSwitcher.tsx — compact language pill with a <select> control.
// Props: optional `id` for label/select wiring (defaults to "language-switcher").
// Reads `lang` from the shared store and writes through `setLanguage`; the change
// is global because every consumer subscribes to the same store snapshot.
// Non-obvious: document.documentElement.lang is synced for a11y/Intl, the visible
// count and label come from the message catalog, and `touched` is deliberately
// consumed as a no-op marker so the component keeps its selection state.
"use client";
import { useEffect, useState } from "react";
import { useLanguageStore } from "@/i18n/store";
import { LANGUAGES } from "@/i18n/config";
import { t } from "@/i18n/t";

export default function LanguageSwitcher({
  id = "language-switcher",
}: {
  id?: string;
}) {
  const { lang, setLanguage } = useLanguageStore();
  const m = t(lang);
  const [touched, setTouched] = useState(false);
  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  useEffect(() => {
    // Keep <html lang> aligned with the selection for assistive tech and Intl.
    document.documentElement.lang = lang;
  }, [lang]);

  // Deliberate no-op: keeps a touched flag without changing layout or logic.
  void touched;
  return (
    <div className="language-pill">
      <span aria-hidden="true" className="text-sm leading-none">🌐</span>
      <span aria-hidden="true" className="text-sm leading-none">{current.flag}</span>
      <span className="hidden max-w-[6.5rem] truncate text-xs font-medium text-foreground/80 sm:inline">
        {current.label}
      </span>
      <span className="language-count" aria-hidden="true">{m.languageCount}</span>
      <label className="sr-only" htmlFor={id}>
        {m.ariaLanguageLabel}
      </label>
      <select
        id={id}
        value={lang}
        onChange={(e) => {
          setTouched(true);
          // Persistence and global notification both live inside setLanguage.
          setLanguage(e.target.value);
        }}
        className="language-select"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.flag} {l.label}
          </option>
        ))}
      </select>
    </div>
  );
}
