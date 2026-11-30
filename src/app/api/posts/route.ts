// Post creation endpoint: POST /api/posts accepts JSON for text, video, or poll posts.
// Requires a client-asserted uid and a country_code drawn from UNIQUE_COUNTRIES so the post
// is eligible for the equal-coverage feed; other fields are trimmed and length-capped.
// Polls need at least 2 non-empty options, serialised into poll_options as JSON. Inserts via
// @/lib/db with a "[]" poll_votes seed and returns { ok, post }. Any client-asserted user may
// post — there is no Firebase token verification here — and errors are caught as 500.
import { NextResponse } from "next/server";
import { getDb, getProfile } from "@/lib/db";
import { UNIQUE_COUNTRIES } from "@/lib/equalCoverage";

export async function POST(req: Request) {
  try {
    const input = await req.json().catch(() => null);
    if (!input || typeof input !== "object") {
      return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    }
    const uid = typeof input.uid === "string" && input.uid.trim() ? input.uid.trim() : null;
    if (!uid) return NextResponse.json({ error: "uid required" }, { status: 401 });

    // Allow any authenticated user to create posts (per product request)
    const profile = getProfile(uid);
    const email = typeof input.email === "string" ? input.email : null;
    void profile;
    void email;


    // Unknown or missing kinds collapse to plain text rather than being rejected.
    const kind = input.kind === "video" ? "video" : input.kind === "poll" ? "poll" : "text";
    const title = typeof input.title === "string" && input.title.trim() ? input.title.trim().slice(0, 200) : null;
    const body = typeof input.body === "string" && input.body.trim() ? input.body.trim().slice(0, 5000) : null;
    const media_url = typeof input.media_url === "string" && input.media_url.trim() ? input.media_url.trim().slice(0, 500) : null;
    const summary = typeof input.summary === "string" && input.summary.trim() ? input.summary.trim().slice(0, 300) : null;
    const language_code = typeof input.language_code === "string" && input.language_code.trim() ? input.language_code.trim().slice(0, 10) : "en";
    // Validate country server-side: only ASEAN countries in the equal-coverage
    // list are accepted, otherwise the post would be filtered out of the feed.
    const country_code = typeof input.country_code === "string" ? input.country_code.trim() : "";
    if (!UNIQUE_COUNTRIES.includes(country_code)) {
      return NextResponse.json({ error: "Invalid country_code" }, { status: 400 });
    }

    let poll_options: string | null = null;
    if (kind === "poll" && Array.isArray(input.poll_options)) {
      const opts = input.poll_options.map((o: unknown) => (typeof o === "string" ? o.trim().slice(0, 80) : "")).filter(Boolean);
      if (opts.length < 2) return NextResponse.json({ error: "Poll needs at least 2 options" }, { status: 400 });
      poll_options = JSON.stringify(opts);
    }

    const info = getDb()
      .prepare(
        "INSERT INTO posts (language_code, country_code, kind, title, body, media_url, summary, created_at, poll_options, poll_votes) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), ?, ?)"
      )
      .run(language_code, country_code, kind, title, body, media_url, summary, poll_options, "[]");

    const post = getDb().prepare("SELECT * FROM posts WHERE id = ?").get(info.lastInsertRowid);
    return NextResponse.json({ ok: true, post });
  } catch (e) {
    console.error("POST /api/posts error", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
