// Admin-only account deletion endpoint: DELETE /api/accounts/[id]?callerUid=..&callerEmail=..
// Enforces that the caller is an admin (stored role or email allowlist via isAdmin) before
// deleting the target user by Firebase uid; self-deletion is rejected so an admin cannot
// lock themselves out through this path. Inputs are query params; output is { ok: true } or
// an error status (400 missing ids/self, 403 non-admin, 500 on failure). Profile/DB access
// goes through @/lib/db; identity is client-asserted, so this is an application-level check.
import { NextResponse } from "next/server";
import { deleteAccountByUid, getProfile } from "@/lib/db";
import { isAdmin } from "@/lib/roles";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const url = new URL(req.url);
    const callerUid = url.searchParams.get("callerUid") || "";
    const callerEmail = url.searchParams.get("callerEmail") || "";
    const { id: targetUid } = await params;
    if (!callerUid || !targetUid) return NextResponse.json({ error: "missing ids" }, { status: 400 });
    // Admin check combines the stored role with an email allowlist (for seeded admins).
    const callerProfile = getProfile(callerUid);
    if (!isAdmin(callerProfile?.role, callerEmail || null)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (callerUid === targetUid) {
      return NextResponse.json({ error: "Cannot delete yourself here" }, { status: 400 });
    }
    // Cascade deletion in @/lib/db removes the target's dependent rows as well.
    deleteAccountByUid(targetUid);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/accounts/[id] error", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
