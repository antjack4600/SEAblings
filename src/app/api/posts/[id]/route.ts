import { NextResponse } from "next/server";
import { deletePostById, getPostById, getProfile, updatePostById } from "@/lib/db";
import { requireAuth } from "@/lib/authServer";
import { isAdmin } from "@/lib/roles";
import { rateLimit, clampString } from "@/lib/apiGuard";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isFinite(id)) return NextResponse.json({ error: "bad id" }, { status: 400 });
  const post = getPostById(id);
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(post);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.res;
  const rl = rateLimit(`post:delete:${auth.user.uid}`, 20, 60_000);
  if (rl) return rl;
  const id = Number((await params).id);
  if (!Number.isFinite(id)) return NextResponse.json({ error: "bad id" }, { status: 400 });
  const post = getPostById(id);
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const profile = getProfile(auth.user.uid);
  const admin = isAdmin(profile?.role, auth.user.email);
  if (!admin && post.author_uid !== auth.user.uid) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  deletePostById(id);
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.res;
  const rl = rateLimit(`post:edit:${auth.user.uid}`, 20, 60_000);
  if (rl) return rl;
  const id = Number((await params).id);
  if (!Number.isFinite(id)) return NextResponse.json({ error: "bad id" }, { status: 400 });
  const post = getPostById(id);
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const profile = getProfile(auth.user.uid);
  const admin = isAdmin(profile?.role, auth.user.email);
  if (!admin && post.author_uid !== auth.user.uid) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  updatePostById(id, { title: clampString(body?.title, 200), body: clampString(body?.body, 5000), summary: clampString(body?.summary, 300) });
  return NextResponse.json({ ok: true, post: getPostById(id) });
}
