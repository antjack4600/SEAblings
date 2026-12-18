// Poll voting endpoint: POST /api/posts/[id]/vote with JSON { optionIndex }.
// Requires verified Firebase ID token; server derives uid from token.
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAuth } from "@/lib/authServer";
import { rateLimit } from "@/lib/apiGuard";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requireAuth(req);
    if (!auth.ok) return auth.res;
    const rl = rateLimit(`vote:${auth.user.uid}`, 60, 60_000);
    if (rl) return rl;

    const input = await req.json().catch(() => null);
    if (!input || typeof input !== "object") return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    const uid = auth.user.uid;
    const optionIndex = typeof input.optionIndex === "number" ? input.optionIndex : Number((input as Record<string, unknown>).optionIndex);
    if (!Number.isInteger(optionIndex) || optionIndex < 0) return NextResponse.json({ error: "optionIndex required" }, { status: 400 });

    const { id } = await params;
    const postId = Number(id);
    if (!Number.isFinite(postId)) return NextResponse.json({ error: "bad id" }, { status: 400 });

    const row = getDb().prepare("SELECT * FROM posts WHERE id = ?").get(postId) as Record<string, unknown> | undefined;
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (row.kind !== "poll") return NextResponse.json({ error: "Not a poll" }, { status: 400 });

    let pollOptions: string[] = [];
    try {
      pollOptions = row.poll_options ? (JSON.parse(String(row.poll_options)) as string[]) : [];
    } catch {
      pollOptions = [];
    }
    if (optionIndex >= pollOptions.length) return NextResponse.json({ error: "Invalid option" }, { status: 400 });

    let votes: Record<string, string[]> = {};
    try {
      const raw = row.poll_votes ? JSON.parse(String(row.poll_votes)) : {};
      if (raw && typeof raw === "object" && !Array.isArray(raw)) votes = raw as Record<string, string[]>;
    } catch {
      votes = {};
    }

    const key = String(optionIndex);
    const alreadyInThis = (votes[key] || []).includes(uid);
    for (const k of Object.keys(votes)) {
      votes[k] = (votes[k] || []).filter((v) => v !== uid);
      if (votes[k].length === 0) delete votes[k];
    }
    if (!alreadyInThis) {
      votes[key] = [...(votes[key] || []), uid];
    }
    getDb().prepare("UPDATE posts SET poll_votes = ? WHERE id = ?").run(JSON.stringify(votes), postId);
    return NextResponse.json({ ok: true, votes });
  } catch (e) {
    console.error("POST /api/posts/[id]/vote error");
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
