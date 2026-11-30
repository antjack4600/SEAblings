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
    const callerProfile = getProfile(callerUid);
    if (!isAdmin(callerProfile?.role, callerEmail || null)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (callerUid === targetUid) {
      return NextResponse.json({ error: "Cannot delete yourself here" }, { status: 400 });
    }
    deleteAccountByUid(targetUid);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/accounts/[id] error", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
