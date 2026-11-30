// src/app/suggestions/page.tsx — public suggestion form; no sign-in required.
// Submits a topic/video/poll idea plus country to /api/suggestions for Anthony to review
// before anything reaches the feed. LanguageSwitcher provides the i18n UI, though the
// form strings themselves are English-only. A hidden honeypot field blocks naive bots.
"use client";
import { useState } from "react";
import LanguageSwitcher from "@/i18n/LanguageSwitcher";
import Footer from "@/components/Footer";

const inputClass = "w-full rounded-md border border-border bg-card px-3 py-2 text-foreground";

const COUNTRY_OPTIONS = [
  { code: "indonesia", label: "Indonesia 🇮🇩" },
  { code: "malaysia", label: "Malaysia 🇲🇾" },
  { code: "singapore", label: "Singapore 🇸🇬" },
  { code: "thailand", label: "Thailand 🇹🇭" },
  { code: "vietnam", label: "Vietnam 🇻🇳" },
  { code: "myanmar", label: "Myanmar 🇲🇲" },
  { code: "cambodia", label: "Cambodia 🇰🇭" },
  { code: "laos", label: "Laos 🇱🇦" },
  { code: "brunei", label: "Brunei 🇧🇳" },
  { code: "philippines", label: "Philippines 🇵🇭" },
  { code: "east_timor", label: "Timor-Leste 🇹🇱" },
  { code: "china", label: "China 🇨🇳" },
  { code: "united_states", label: "United States 🇺🇸" },
];

export default function SuggestionsPage() {
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [kind, setKind] = useState<"" | "video" | "poll" | "story">("");
  const [country, setCountry] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Honeypot: real users never fill this hidden field; bots that do are silently dropped.
    const hp = e.currentTarget.querySelector<HTMLInputElement>("#suggestions-hp")?.value ?? "";
    if (hp.trim() !== "") return;
    if (!country) {
      setMsg("Please select a country.");
      return;
    }
    setBusy(true);
    try {
      // Country is required; the API stores the idea for later editorial review.
      const res = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: title || undefined,
          summary,
          kind: kind || undefined,
          country_code: country,
          hp,
        }),
      });
      setMsg(res.ok ? "Thanks! Anthony will review your suggestion." : "Failed to save.");
      if (res.ok) {
        setTitle("");
        setSummary("");
        setKind("");
        setCountry("");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-full flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <img src="/SEAb lings_Only_logo.svg" alt="" width={32} height={32} className="w-8 h-8 object-cover rounded-md" />
            <h1 className="text-2xl font-bold text-foreground">Suggest a Story</h1>
          </div>
          <LanguageSwitcher />
        </div>
        <p className="text-sm text-foreground/60 mb-4">
          Suggest a story, video, or poll idea for SEAblings Only. Pick the country and tell us what you have in mind.
        </p>
        <p className="text-sm text-foreground/60 leading-relaxed mb-4">
          Anthony reviews suggestions before anything appears in the feed. Include a link if you have one.
        </p>
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          {/* Visually and ARIA-hidden decoy input; see the honeypot check in onSubmit. */}
          <div className="suggestions-hp hidden" hidden aria-hidden="true">
            <input
              id="suggestions-hp"
              name="hp"
              type="text"
              tabIndex={-1}
              {...({ autocomplete: "off" } as React.InputHTMLAttributes<HTMLInputElement>)}
              className="sr-only"
              style={{ display: "none" }}
            />
          </div>
          <label className="text-sm text-foreground/70">
            Country
            <select value={country} onChange={(e) => setCountry(e.target.value)} required className={inputClass + " mt-1"}>
              <option value="">Select a country…</option>
              {COUNTRY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
          </label>
          <label className="text-sm text-foreground/70">
            Kind (optional)
            <select value={kind} onChange={(e) => setKind(e.target.value as "" | "video" | "poll" | "story")} className={inputClass + " mt-1"}>
              <option value="">Select kind (optional)</option>
              <option value="story">Story</option>
              <option value="video">Video</option>
              <option value="poll">Poll</option>
            </select>
          </label>
          <label className="text-sm text-foreground/70">
            Title (optional)
            <input value={title} onChange={(e) => setTitle(e.target.value)} enterKeyHint="enter" className={inputClass + " mt-1"} />
          </label>
          <label className="text-sm text-foreground/70">
            Your suggested story or link
            <textarea value={summary} onChange={(e) => setSummary(e.target.value)} required rows={4} enterKeyHint="enter" className={inputClass + " mt-1"} />
          </label>
          <button type="submit" disabled={busy} className="rounded-md bg-accent px-3 py-2 font-medium text-background hover:bg-accent/90 disabled:opacity-50">
            {busy ? "…" : "Save suggestion"}
          </button>
          {msg && <p className="text-sm text-gold">{msg}</p>}
        </form>
        <Footer />
      </div>
    </main>
  );
}
