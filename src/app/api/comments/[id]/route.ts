// Admin-only comment moderation endpoint: DELETE /api/comments/[id]?callerUid=..&callerEmail=..
// Verifies the caller is an admin via isAdmin (stored role or email allowlist), then parses
// the path id as a number and deletes that comment from SQLite. Inputs are the caller's query
// params plus the numeric comment id; output is { ok: true } or 400 (missing/invalid id),
// 403 (non-admin), 500 (server error). The uid is client-asserted, not Firebase-verified.
import { NextResponse } from "next/server";
import { deleteCommentById, getProfile } from "@/lib/db";
import { isAdmin } from "@/lib/roles";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const url = new URL(req.url);
    const callerUid = url.searchParams.get("callerUid") || "";
    const callerEmail = url.searchParams.get("callerEmail") || "";
    if (!callerUid) return NextResponse.json({ error: "missing callerUid" }, { status: 400 });
    const callerProfile = getProfile(callerUid);
    if (!isAdmin(callerProfile?.role, callerEmail || null)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { id: idStr } = await params;
    // Reject non-numeric ids before issuing any DB write.
    const id = Number(idStr);
    if (!Number.isFinite(id)) return NextResponse.json({ error: "bad id" }, { status: 400 });
    deleteCommentById(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/comments/[id] error", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
