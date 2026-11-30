// src/app/terms/page.tsx — SEAblings Only terms of use, authored in 17 languages.
// Public to everyone, signed in or not. Reads the active language from useLanguageStore()
// and renders the matching text via getLegal(lang).terms + the shared LegalDocumentView.
// No auth gate and no feed dependency; all copy is localized.
"use client";
import { useLanguageStore } from "@/i18n/store";
import { getLegal } from "@/i18n/legal";
import LegalDocumentView from "@/components/LegalDocumentView";

export default function TermsPage() {
  const { lang } = useLanguageStore();
  // getLegal() holds all authored translations; pick the terms document for this language.
  return <LegalDocumentView doc={getLegal(lang).terms} />;
}
