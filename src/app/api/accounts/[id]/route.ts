// Account deletion endpoint: DELETE /api/accounts/[id]
// Requires a verified Firebase ID token. A user may delete their own account;
// an admin may delete another account (not themselves via this admin path).
import { NextResponse } from "next/server";
import { deleteAccountByUid, getProfile } from "@/lib/db";
import { isAdmin } from "@/lib/roles";
import { requireAuth } from "@/lib/authServer";
import { rateLimit } from "@/lib/apiGuard";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requireAuth(req);
    if (!auth.ok) return auth.res;
    const rl = rateLimit(`accounts:delete:${auth.user.uid}`, 10, 60_000);
    if (rl) return rl;

    const { id: targetUid } = await params;
    if (!targetUid) return NextResponse.json({ error: "missing id" }, { status: 400 });

    const isSelf = auth.user.uid === targetUid;
    if (!isSelf) {
      const callerProfile = getProfile(auth.user.uid);
      if (!isAdmin(callerProfile?.role, auth.user.email)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    deleteAccountByUid(targetUid);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/accounts/[id] error");
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
