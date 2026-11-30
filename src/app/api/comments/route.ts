// Comments API: GET /api/comments?postId=N returns a post's comments; POST creates one.
// GET requires a positive integer postId query param; POST requires a non-empty string body
// and a positive integer postId in JSON, with an optional client-asserted userId. Outputs:
// GET returns the comment list, POST returns the created comment with status 201, or 400 on
// invalid input. Comments are anonymous community content, so userId is not authenticated;
// validation and persistence live in @/lib/db and no admin role is required to post.
import { NextResponse } from "next/server";
import { getComments, addComment } from "@/lib/db";

// Post ids must be positive integers; anything else becomes 0 (the invalid sentinel).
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
  const body = await req.json().catch(() => null);
  if (!body || typeof body.body !== "string" || !body.body.trim()) {
    return NextResponse.json({ error: "body required" }, { status: 400 });
  }
  const postId = Number(body.postId);
  if (!Number.isInteger(postId) || postId <= 0) {
    return NextResponse.json({ error: "postId required" }, { status: 400 });
  }
  // Comments are anonymous community content; userId is client-asserted (see profile route).
  const userId = typeof body.userId === "string" && body.userId.trim() !== "" ? body.userId.trim() : null;
  const comment = addComment(postId, userId, body.body);
  return NextResponse.json(comment, { status: 201 });
}
