// Friend ("like") relationship API.
// GET /api/friends?uid1=..&uid2=.. reports whether uid1 liked uid2 -> { isFriend }.
// POST stores a verified likerUid's like for likedUid and reports mutuality.
// Auth: both endpoints require a verified Firebase ID token (bearer).
// The server derives/validates the acting uid from the token (no trust of client uid).
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAuth } from "@/lib/authServer";
import { rateLimit, clampString } from "@/lib/apiGuard";

export async function GET(req: Request) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.res;
  const rl = rateLimit(`friends:get:${auth.user.uid}`, 120, 60_000);
  if (rl) return rl;

  const { searchParams } = new URL(req.url);
  const uid1 = clampString(searchParams.get("uid1"), 128);
  const uid2 = clampString(searchParams.get("uid2"), 128);
  if (!uid1 || !uid2) return NextResponse.json({ error: "uid1 and uid2 required" }, { status: 400 });
  // Only allow checking relationships involving the authenticated user.
  if (auth.user.uid !== uid1 && auth.user.uid !== uid2) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const row = getDb().prepare("SELECT 1 FROM friends WHERE liker_uid = ? AND liked_uid = ?").get(uid1, uid2);
  return NextResponse.json({ isFriend: !!row }, { status: 200 });
}

export async function POST(req: Request) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.res;
  const rl = rateLimit(`friends:post:${auth.user.uid}`, 30, 60_000);
  if (rl) return rl;

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  const likedUid = clampString((body as Record<string, unknown>).likedUid, 128);
  const likerUid = auth.user.uid; // derived from verified token
  if (!likedUid || likerUid === likedUid) return NextResponse.json({ error: "Missing or invalid uids" }, { status: 400 });
  const db = getDb();
  try {
    db.prepare("INSERT OR IGNORE INTO friends (liker_uid, liked_uid) VALUES (?, ?)").run(likerUid, likedUid);
    const mutualRow = db.prepare("SELECT 1 FROM friends WHERE liker_uid = ? AND liked_uid = ?").get(likedUid, likerUid);
    return NextResponse.json({ ok: true, isMutual: !!mutualRow }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }
}
