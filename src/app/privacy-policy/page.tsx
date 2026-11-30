// src/app/privacy-policy/page.tsx — SEAblings Only privacy policy, authored in 17 languages.
// Public to everyone, signed in or not. Reads the active language from useLanguageStore()
// and renders the matching text via getLegal(lang).privacy + the shared LegalDocumentView.
// No auth gate and no feed dependency; all copy is localized.
"use client";
import { useLanguageStore } from "@/i18n/store";
import { getLegal } from "@/i18n/legal";
import LegalDocumentView from "@/components/LegalDocumentView";

export default function PrivacyPolicyPage() {
  const { lang } = useLanguageStore();
  // getLegal() holds all authored translations; pick the privacy document for this language.
  return <LegalDocumentView doc={getLegal(lang).privacy} />;
}
