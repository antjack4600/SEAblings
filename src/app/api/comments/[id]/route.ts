// Admin-only comment moderation endpoint: DELETE /api/comments/[id]
// Requires a verified Firebase ID token; admin status is derived server-side.
import { NextResponse } from "next/server";
import { deleteCommentById, getProfile } from "@/lib/db";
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
    const rl = rateLimit(`comments:delete:${auth.user.uid}`, 30, 60_000);
    if (rl) return rl;

    const callerProfile = getProfile(auth.user.uid);
    if (!isAdmin(callerProfile?.role, auth.user.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { id: idStr } = await params;
    const id = Number(idStr);
    if (!Number.isFinite(id)) return NextResponse.json({ error: "bad id" }, { status: 400 });
    deleteCommentById(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/comments/[id] error");
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
