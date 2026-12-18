// Comments API: GET /api/comments?postId=N returns a post's comments; POST creates one.
// POST requires a verified Firebase ID token; server derives the user id.
import { NextResponse } from "next/server";
import { getComments, addComment } from "@/lib/db";
import { requireAuth } from "@/lib/authServer";
import { rateLimit, clampString } from "@/lib/apiGuard";

function parsePostId(v: string | null): number {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : 0;
}

export async function GET(req: Request) {
  const postId = parsePostId(new URL(req.url).searchParams.get("postId"));
  if (!postId) return NextResponse.json({ error: "postId required" }, { status: 400 });
  return NextResponse.json(getComments(postId));
}

export async function POST(req: Request) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.res;
  const rl = rateLimit(`comments:post:${auth.user.uid}`, 20, 60_000);
  if (rl) return rl;

  const body = await req.json().catch(() => null);
  const text = clampString((body as Record<string, unknown> | null)?.body, 2000);
  if (!text) {
    return NextResponse.json({ error: "body required" }, { status: 400 });
  }
  const postId = Number((body as Record<string, unknown>).postId);
  if (!Number.isInteger(postId) || postId <= 0) {
    return NextResponse.json({ error: "postId required" }, { status: 400 });
  }
  const comment = addComment(postId, auth.user.uid, text);
  return NextResponse.json(comment, { status: 201 });
}
