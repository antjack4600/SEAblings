// Admin role-management endpoint: POST /api/roles sets a target user's role to creator|user.
// Requires a verified Firebase ID token; admin status is derived server-side.
import { NextResponse } from "next/server";
import { getProfile, setProfileRole } from "@/lib/db";
import { isAdmin } from "@/lib/roles";
import { requireAuth } from "@/lib/authServer";
import { rateLimit, clampString } from "@/lib/apiGuard";

export async function POST(req: Request) {
  try {
    const auth = await requireAuth(req);
    if (!auth.ok) return auth.res;
    const rl = rateLimit(`roles:${auth.user.uid}`, 30, 60_000);
    if (rl) return rl;

    const input = await req.json().catch(() => null);
    if (!input || typeof input !== "object") return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    const targetUid = clampString((input as Record<string, unknown>).targetUid, 128);
    const newRole = (input as Record<string, unknown>).role === "creator" || (input as Record<string, unknown>).role === "user"
      ? ((input as Record<string, unknown>).role as "creator" | "user")
      : null;

    if (!targetUid || !newRole) {
      return NextResponse.json({ error: "targetUid, role (creator|user) required" }, { status: 400 });
    }
    const callerProfile = getProfile(auth.user.uid);
    if (!isAdmin(callerProfile?.role, auth.user.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (targetUid === auth.user.uid) {
      return NextResponse.json({ error: "Cannot change your own role here" }, { status: 400 });
    }
    setProfileRole(targetUid, newRole);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("POST /api/roles error");
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
