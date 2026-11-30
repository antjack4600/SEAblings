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
    const id = Number(idStr);
    if (!Number.isFinite(id)) return NextResponse.json({ error: "bad id" }, { status: 400 });
    deleteCommentById(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/comments/[id] error", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
