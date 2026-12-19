import { NextResponse } from "next/server";
import { addReport } from "@/lib/db";
import { requireAuth } from "@/lib/authServer";
import { rateLimit, clampString } from "@/lib/apiGuard";

export async function POST(req: Request) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.res;
  const rl = rateLimit(`reports:${auth.user.uid}`, 10, 60_000);
  if (rl) return rl;
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const reason = clampString(body?.reason, 500);
  const postId = Number(body?.postId);
  const commentId = Number(body?.commentId);
  if (!reason) return NextResponse.json({ error: "reason required" }, { status: 400 });
  addReport({ postId: Number.isFinite(postId) ? postId : null, commentId: Number.isFinite(commentId) ? commentId : null, reporterUid: auth.user.uid, reason });
  return NextResponse.json({ ok: true });
}
