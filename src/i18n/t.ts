// src/i18n/t.ts — translation helper for SEAblings
// Thin wrapper around getMessages(): t(lang) returns the fully merged message
// object for a language code. There is no React state here — callers pass the
// `lang` they read from useLanguageStore(), so a language change re-renders them
// through the store subscription and they pick up new messages on the next render.
import { getMessages } from "./translations";

export function t(lang: string) {
  // getMessages already falls back to the EN baseline, so this always has keys.
  return getMessages(lang);
}
