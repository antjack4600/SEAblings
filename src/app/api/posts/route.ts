// Post creation endpoint: POST /api/posts accepts JSON for text, video, or poll posts.
// Requires a verified Firebase ID token (bearer); the server derives the author identity.
// Country_code must be in UNIQUE_COUNTRIES. Fields are trimmed and length-capped.
// Polls need 2-8 non-empty options. media_url must be https and (for video) a supported host.
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { UNIQUE_COUNTRIES } from "@/lib/equalCoverage";
import { requireAuth } from "@/lib/authServer";
import { rateLimit, clampString, isHttpsUrl } from "@/lib/apiGuard";

function isAllowedVideoUrl(url: string): boolean {
  try {
    const u = new URL(url);
    const h = u.hostname.toLowerCase();
    return h === "youtu.be" || h.endsWith("youtube.com") || h.endsWith("vimeo.com");
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireAuth(req);
    if (!auth.ok) return auth.res;
    const rl = rateLimit(`posts:create:${auth.user.uid}`, 10, 60_000);
    if (rl) return rl;

    const input = await req.json().catch(() => null);
    if (!input || typeof input !== "object") {
      return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    }

    const kind = input.kind === "video" ? "video" : input.kind === "poll" ? "poll" : "text";
    const title = clampString(input.title, 200);
    const body = clampString(input.body, 5000);
    const summary = clampString(input.summary, 300);
    const language_code = clampString(input.language_code, 10) || "en";
    const country_code = clampString(input.country_code, 40) || "";
    if (!UNIQUE_COUNTRIES.includes(country_code)) {
      return NextResponse.json({ error: "Invalid country_code" }, { status: 400 });
    }

    let media_url = clampString(input.media_url, 500);
    if (media_url && !isHttpsUrl(media_url)) {
      return NextResponse.json({ error: "media_url must be https" }, { status: 400 });
    }
    if (kind === "video") {
      if (!media_url || !isAllowedVideoUrl(media_url)) {
        return NextResponse.json({ error: "Video URL must be a YouTube or Vimeo https link" }, { status: 400 });
      }
    }
    if (kind !== "video" && kind !== "text" && kind !== "poll") {
      // unreachable due to normalization, keep safe
    }
    if (kind === "text") {
      // allow media_url only if https (image/link) is acceptable; keep as-is
    }

    let poll_options: string | null = null;
    if (kind === "poll") {
      if (!Array.isArray(input.poll_options)) return NextResponse.json({ error: "Poll options required" }, { status: 400 });
      const opts = input.poll_options
        .map((o: unknown) => (typeof o === "string" ? o.trim().slice(0, 80) : ""))
        .filter(Boolean);
      const uniq = Array.from(new Set(opts));
      if (uniq.length < 2 || uniq.length > 8) return NextResponse.json({ error: "Poll needs 2 to 8 options" }, { status: 400 });
      poll_options = JSON.stringify(uniq);
    } else {
      media_url = kind === "video" ? media_url : (media_url && isHttpsUrl(media_url) ? media_url : null);
    }

    const info = getDb()
      .prepare(
        "INSERT INTO posts (language_code, country_code, kind, title, body, media_url, summary, created_at, poll_options, poll_votes, author_uid) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), ?, ?, ?)"
      )
      .run(language_code, country_code, kind, title, body, media_url, summary, poll_options, "[]", auth.user.uid);

    const post = getDb().prepare("SELECT * FROM posts WHERE id = ?").get(info.lastInsertRowid);
    return NextResponse.json({ ok: true, post });
  } catch (e) {
    console.error("POST /api/posts error");
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
