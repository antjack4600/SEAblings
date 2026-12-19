// src/components/PostCard.tsx — renders one feed post as text, video or poll.
// Props: `post` (Post), `locale` (for relative timestamps), `originalLabel`
// (localized "Original" prefix). Auth comes from useAuth; the only local state is
// the poll vote map seeded from post.poll_votes. Non-obvious decisions: recognized
// YouTube/Vimeo URLs become iframes (other URLs stay native <video>/<img>), and
// votes are Record<optionIndex, uid[]> with a single-choice-per-user toggle whose
// result is taken wholesale from the API response rather than merged locally.
import { useEffect, useState } from "react";
import type { Post } from "@/lib/types";
import { useAuth } from "@/app/providers/AuthProvider";
import { LANGUAGES } from "@/i18n/config";
import Comments from "@/components/Comments";

// Country codes used in the feed (equal-coverage map + seeded posts) → flags.
const COUNTRY_FLAGS: Record<string, string> = {
  indonesia: "🇮🇩",
  malaysia: "🇲🇾",
  philippines: "🇵🇭",
  thailand: "🇹🇭",
  vietnam: "🇻🇳",
  myanmar: "🇲🇲",
  cambodia: "🇰🇭",
  laos: "🇱🇦",
  brunei: "🇧🇳",
  east_timor: "🇹🇱",
  "east timor": "🇹🇱",
  singapore: "🇸🇬",
  united_states: "🇺🇸",
  unitedstates: "🇺🇸",
};

function countryFlag(code?: string): string {
  if (!code) return "🌐";
  return COUNTRY_FLAGS[code.toLowerCase().replaceAll(" ", "_")] ?? COUNTRY_FLAGS[code.toLowerCase()] ?? "🌐";
}

function languageChip(code?: string): string {
  if (!code) return "—";
  const lang = LANGUAGES.find((l) => l.code === code);
  return lang ? lang.name : code;
}

function timeAgo(iso: string, locale: string): string {
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const ms = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(ms) || ms >= 0) return rtf.format(0, "day");
  const mins = Math.floor(-ms / 60000);
  const hours = Math.floor(mins / 60);
  if (mins < 1) return rtf.format(Math.floor(-ms / 1000), "second");
  if (hours < 24) return rtf.format(-hours, "hour");
  return rtf.format(Math.floor(-hours / 24), "day");
}

// Detect both youtu.be short links and youtube.com watch URLs (?v=...).
function getYouTubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com")) {
      return u.searchParams.get("v");
    }
    if (u.hostname === "youtu.be") {
      return u.pathname.slice(1) || null;
    }
  } catch {
    return null;
  }
  return null;
}

// Vimeo IDs are the first non-empty path segment (e.g. /video/12345).
function getVimeoId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("vimeo.com")) {
      const parts = u.pathname.split("/").filter(Boolean);
      return parts[0] || null;
    }
  } catch {
    return null;
  }
  return null;
}

export default function PostCard({
  post,
  locale,
  originalLabel,
}: {
  post: Post;
  locale: string;
  originalLabel: string;
}) {
  const { user } = useAuth();
  // Seed only from a well-formed object; legacy/array vote data starts empty
  // rather than crashing the option counts below.
  const [pollVotes, setPollVotes] = useState<Record<string, string[]>>(post.poll_votes && typeof post.poll_votes === "object" && !Array.isArray(post.poll_votes) ? post.poll_votes : {});
  const [mediaConsent, setMediaConsent] = useState(false);
  useEffect(() => {
    const read = () => {
      try { const v = JSON.parse(localStorage.getItem("sea_blings_consent") || "null"); setMediaConsent(!!v?.media && !!v?.decided); } catch { setMediaConsent(false); }
    };
    read();
    window.addEventListener("sea-consent-change", read);
    return () => window.removeEventListener("sea-consent-change", read);
  }, []);
  const avatar = (user?.displayName || user?.email || "?").trim()[0]?.toUpperCase() || "?";
  const mediaUrl: string | undefined = post.media_url ?? undefined;

  // Voting is an API toggle with one choice per user: clicking a different option
  // moves the uid, clicking the same one removes it. The server is authoritative —
  // a successful response replaces the whole local map instead of patching it.
  const castVote = async (optionIndex: number) => {
    if (!user) return;
    try {
      const { authHeaders } = await import("@/lib/clientAuth");
      const headers = await authHeaders({ "content-type": "application/json" });
      const res = await fetch(`/api/posts/${post.id}/vote`, {
        method: "POST",
        headers,
        body: JSON.stringify({ optionIndex }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j.votes && typeof j.votes === "object") setPollVotes(j.votes as Record<string, string[]>);
    } catch {
      // ignore
    }
  };

  // Counts come from the uid arrays; the user's current choice is the option key
  // whose array contains their uid (undefined means they have not voted).
  const totalVotes = Object.values(pollVotes).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
  const myVoteIndex = user ? Object.entries(pollVotes).find(([, arr]) => Array.isArray(arr) && arr.includes(user.uid))?.[0] : undefined;

  return (
    <article data-post-card className="feed-card">
      {mediaUrl && (
        <div className="feed-media">
          {post.kind === "video" ? (
            // URL → embed detection: known hosts become privacy-friendly iframes;
            // anything unrecognized falls back to a native <video> element.
            (() => {
              const ytId = getYouTubeId(mediaUrl);
              const vimeoId = getVimeoId(mediaUrl);
              if ((ytId || vimeoId) && !mediaConsent) {
                return <div className="feed-media-video flex items-center justify-center p-4 text-sm text-foreground/70" style={{ minHeight: "240px", border: "1px solid var(--line)" }}>Third-party video blocked until you allow media in cookie preferences. <button type="button" className="ml-2 underline text-gold" onClick={() => { try { localStorage.setItem("sea_blings_consent", JSON.stringify({necessary:true,media:true,decided:true})); window.dispatchEvent(new Event("sea-consent-change")); } catch {} }}>Allow media</button></div>;
              }
              if (ytId) {
                return <iframe className="feed-media-video" src={`https://www.youtube-nocookie.com/embed/${ytId}`} title={post.title ?? "Video"} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen style={{ width: "100%", minHeight: "240px", border: 0 }} />;
              }
              if (vimeoId) {
                return <iframe className="feed-media-video" src={`https://player.vimeo.com/video/${vimeoId}?dnt=1`} title={post.title ?? "Video"} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen style={{ width: "100%", minHeight: "240px", border: 0 }} />;
              }
              return <video controls className="feed-media-video" src={mediaUrl} />;
            })()
          ) : (
            <img src={mediaUrl} alt={post.title ?? ""} className="feed-media-img" />
          )}
        </div>
      )}
      <div className="feed-card-icons">
        <span className="feed-icon-chip feed-icon-avatar" data-icon="avatar" title={user?.email ?? "Community"}>
          {avatar}
        </span>
        <span className="feed-icon-chip" data-icon="country" title={post.country_code ?? "Community"}>
          {countryFlag(post.country_code)}
        </span>
        <span className="feed-icon-chip" data-icon="language" title={languageChip(post.language_code)}>
          {languageChip(post.language_code)}
        </span>
        <span className="feed-icon-chip" data-icon="time">
          {post.created_at ? timeAgo(post.created_at, locale) : ""}
        </span>
      </div>
      <h2 data-post-title className="feed-card-title">{post.title || "(untitled)"}</h2>
      {post.kind === "poll" && Array.isArray(post.poll_options) && post.poll_options.length > 0 && (
        <div style={{ margin: "0.75rem 0", display: "grid", gap: "0.5rem" }}>
          <p style={{ fontSize: "0.8rem", color: "var(--ink-soft)", margin: 0 }}>Poll · {totalVotes} vote{totalVotes === 1 ? "" : "s"}</p>
          {post.poll_options.map((opt, i) => {
            const count = (pollVotes[String(i)] || []).length;
            const isMine = myVoteIndex === String(i);
            return (
              <button
                key={i}
                type="button"
                onClick={() => void castVote(i)}
                disabled={!user}
                className="text-left w-full rounded-md px-3 py-2 disabled:opacity-60"
                style={{ border: isMine ? "1px solid var(--gold)" : "1px solid var(--line)", background: isMine ? "rgba(255,200,87,0.15)" : "rgba(255,255,255,0.04)", color: "var(--ink)" }}
              >
                <span>{opt}</span>
                <span style={{ float: "right", color: "var(--ink-soft)", fontSize: "0.85rem" }}>{count}</span>
              </button>
            );
          })}
          {!user && <p className="text-xs text-foreground/60">Sign in to vote.</p>}
        </div>
      )}
      {post.summary && post.kind !== "poll" && (
        <p className="feed-card-summary">{post.summary}</p>
      )}
      {post.body && post.kind !== "poll" && (
        <p style={{ whiteSpace: "pre-wrap", color: "var(--ink-soft)", marginTop: "0.5rem" }}>{post.body}</p>
      )}
      <div className="feed-card-meta">
        {post.country_code && (
          <span data-post-original className="feed-original">
            {originalLabel}: {post.originalLanguage ?? post.language_code}
          </span>
        )}
        <div className="flex gap-2 mt-2">
          <a className="text-xs text-gold underline" href={`/posts/${post.id}`}>Open post</a>
          <button type="button" className="text-xs text-foreground/65 underline" onClick={async ()=>{ if(!user) return; const reason=window.prompt('Reason for report'); if(!reason) return; const {authHeaders}=await import('@/lib/clientAuth'); const headers=await authHeaders({'content-type':'application/json'}); await fetch('/api/reports',{method:'POST',headers,body:JSON.stringify({postId:post.id,reason})}); alert('Report submitted.'); }}>Report</button>
        </div>
        <Comments postId={post.id} />
      </div>
    </article>
  );
}
