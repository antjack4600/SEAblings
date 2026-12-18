// Profile API: GET /api/profile?uid=.. reads a profile; POST upserts the caller's own profile.
// POST requires a verified Firebase ID token; server derives uid (no client-asserted uid).
import { NextResponse } from "next/server";
import { getProfile, upsertProfile, type Profile } from "@/lib/db";
import { requireAuth } from "@/lib/authServer";
import { rateLimit, clampString } from "@/lib/apiGuard";

const PROFILE_KEYS = [
  "username", "name", "country", "language", "gender", "education", "city",
  "date_of_birth", "bio", "avatar",
] as const;

const LIMITS: Record<string, number> = {
  username: 40, name: 80, country: 40, language: 16, gender: 32, education: 80,
  city: 80, date_of_birth: 32, bio: 500, avatar: 500,
};

export async function GET(req: Request) {
  const uid = clampString(new URL(req.url).searchParams.get("uid"), 128);
  if (!uid) return NextResponse.json({ error: "uid required" }, { status: 400 });
  return NextResponse.json(getProfile(uid) ?? null);
}

export async function POST(req: Request) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.res;
  const rl = rateLimit(`profile:${auth.user.uid}`, 30, 60_000);
  if (rl) return rl;

  const input = await req.json().catch(() => null);
  if (!input || typeof input !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const allowed: Partial<Profile> = {};
  for (const key of PROFILE_KEYS) {
    const v = (input as Record<string, unknown>)[key];
    if (typeof v === "string" && v.trim() !== "") {
      const max = LIMITS[key] ?? 200;
      allowed[key] = v.trim().slice(0, max) as Profile[typeof key];
    }
  }
  upsertProfile(auth.user.uid, allowed);
  return NextResponse.json({ ok: true, profile: getProfile(auth.user.uid) });
}
