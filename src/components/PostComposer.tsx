// src/components/PostComposer.tsx — client form for creating text/video/poll posts.
// Props: `onPosted` callback fired only after a successful POST. State: kind,
// country, title, body, mediaUrl, pollText, busy and err. Non-obvious: country
// options come from the language→country map that drives the feed filter so a new
// post cannot be hidden; the default is the first ASEAN country; poll options are
// split on newlines/commas; and anonymous users get null (sign-in is the only gate).
"use client";
import { useState } from "react";
import { useAuth } from "@/app/providers/AuthProvider";
// Country options come from the same language→country map that drives equal
// coverage, so every post we create is guaranteed to be visible in the feed.
import { LANGUAGES } from "@/lib/languages";

const COUNTRIES = [...new Set(LANGUAGES.map((l) => l.country))];

type Props = { onPosted: () => void };

export default function PostComposer({ onPosted }: Props) {
  const { user } = useAuth();
  const [kind, setKind] = useState<"text" | "video" | "poll">("text");
  // Default to the first ASEAN country so posts are never dropped by the feed filter.
  const [country, setCountry] = useState<string>(COUNTRIES[0]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [pollText, setPollText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // Anonymous visitors cannot post: hide the form rather than show disabled fields.
  if (!user) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      // Poll answers may be newline- or comma-separated; drop blank entries.
      const pollOptions = kind === "poll"
        ? pollText.split(/\n|,/).map((s) => s.trim()).filter(Boolean)
        : undefined;
      const { authHeaders } = await import("@/lib/clientAuth");
      const headers = await authHeaders({ "content-type": "application/json" });
      const res = await fetch("/api/posts", {
        method: "POST",
        headers,
        body: JSON.stringify({
          kind,
          title: title || undefined,
          body: body || undefined,
          // Only video posts carry media_url; text and poll posts send undefined.
          media_url: kind === "video" ? mediaUrl || undefined : undefined,
          poll_options: pollOptions,
          language_code: "en",
          country_code: country,
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j?.error || "Failed to post");
      setTitle("");
      setBody("");
      setMediaUrl("");
      setPollText("");
      onPosted();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to post");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="feed-card" style={{ padding: "1.5rem" }} aria-label="Create post">
      <h3 style={{ marginTop: 0, marginBottom: "1rem", fontFamily: "var(--font-latin-heading), sans-serif" }}>Create a post</h3>
      <form onSubmit={submit} style={{ display: "grid", gap: "0.75rem" }}>
        <label style={{ display: "grid", gap: "0.25rem" }}>
          <span style={{ fontSize: "0.8rem", color: "var(--ink-soft)" }}>Type</span>
          <select value={kind} onChange={(e) => setKind(e.target.value as "text" | "video" | "poll")} className="px-3 py-2 rounded" style={{ background: "rgba(255,255,255,0.08)", color: "var(--ink)", border: "1px solid var(--line)" }}>
            <option value="text">Text</option>
            <option value="video">Video (URL)</option>
            <option value="poll">Poll</option>
          </select>
        </label>
        <label style={{ display: "grid", gap: "0.25rem" }}>
          <span style={{ fontSize: "0.8rem", color: "var(--ink-soft)" }}>Country</span>
          <select value={country} onChange={(e) => setCountry(e.target.value)} className="px-3 py-2 rounded" style={{ background: "rgba(255,255,255,0.08)", color: "var(--ink)", border: "1px solid var(--line)" }}>
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>{c.replaceAll("_", " ").replace(/\b\w/g, (ch) => ch.toUpperCase())}</option>
            ))}
          </select>
        </label>
        <label style={{ display: "grid", gap: "0.25rem" }}>
          <span style={{ fontSize: "0.8rem", color: "var(--ink-soft)" }}>Title (optional)</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="px-3 py-2 rounded" style={{ background: "rgba(255,255,255,0.06)", color: "var(--ink)", border: "1px solid var(--line)" }} placeholder="Headline" />
        </label>
        {kind !== "poll" && (
          <label style={{ display: "grid", gap: "0.25rem" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--ink-soft)" }}>Body</span>
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} className="px-3 py-2 rounded" style={{ background: "rgba(255,255,255,0.06)", color: "var(--ink)", border: "1px solid var(--line)", resize: "vertical" }} placeholder="What's happening?" />
          </label>
        )}
        {kind === "video" && (
          <label style={{ display: "grid", gap: "0.25rem" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--ink-soft)" }}>Video URL</span>
            <input value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} className="px-3 py-2 rounded" style={{ background: "rgba(255,255,255,0.06)", color: "var(--ink)", border: "1px solid var(--line)" }} placeholder="YouTube/Vimeo link or direct video URL" />
          </label>
        )}
        {kind === "poll" && (
          <label style={{ display: "grid", gap: "0.25rem" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--ink-soft)" }}>Poll options (one per line, or comma-separated)</span>
            <textarea value={pollText} onChange={(e) => setPollText(e.target.value)} rows={3} className="px-3 py-2 rounded" style={{ background: "rgba(255,255,255,0.06)", color: "var(--ink)", border: "1px solid var(--line)", resize: "vertical" }} placeholder={"Option A\nOption B\nOption C"} />
          </label>
        )}
        {err && <p className="text-sm text-gold" role="alert">{err}</p>}
        <button type="submit" disabled={busy} className="rounded-full px-5 py-2 font-medium disabled:opacity-60" style={{ background: "linear-gradient(135deg, var(--gold), var(--gold-bright))", color: "#07203b" }}>
          {busy ? "Posting…" : "Post"}
        </button>
      </form>
    </section>
  );
}
