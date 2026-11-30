// Admin role-management endpoint: POST /api/roles sets a target user's role to creator|user.
// Inputs: JSON { callerUid, callerEmail, targetUid, role } — caller identity is client-asserted,
// and admin rights are decided by isAdmin() from the stored role plus an email allowlist.
// Only the two mutable community roles are accepted; granting admin here is rejected. Writes
// go through setProfileRole in @/lib/db; output is { ok: true } or 400/403/500.
import { NextResponse } from "next/server";
import { getProfile, setProfileRole } from "@/lib/db";
import { isAdmin } from "@/lib/roles";

export async function POST(req: Request) {
  try {
    const input = await req.json().catch(() => null);
    if (!input || typeof input !== "object") return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    const callerUid = typeof input.callerUid === "string" && input.callerUid.trim() ? input.callerUid.trim() : null;
    const callerEmail = typeof input.callerEmail === "string" ? input.callerEmail : null;
    const targetUid = typeof input.targetUid === "string" && input.targetUid.trim() ? input.targetUid.trim() : null;
    // Only these two community roles are assignable; "admin" cannot be granted here.
    const newRole = input.role === "creator" || input.role === "user" ? input.role : null;

    if (!callerUid || !targetUid || !newRole) {
      return NextResponse.json({ error: "callerUid, targetUid, role (creator|user) required" }, { status: 400 });
    }
    const callerProfile = getProfile(callerUid);
    if (!isAdmin(callerProfile?.role, callerEmail)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    setProfileRole(targetUid, newRole);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("POST /api/roles error", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
