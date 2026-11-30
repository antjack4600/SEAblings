// Suggestion box API: GET returns the 50 most recent suggestions; POST records a new one.
// POST inputs are title, summary, kind, country_code and tags passed to addSuggestion in
// @/lib/db; the "hp" field is a honeypot that silently accepts but discards bot submissions.
// GET is publicly readable (no auth); POST is open by design with only bot filtering as
// protection. Outputs: suggestion array (GET) or { id, ok } with status 201 (POST), 400 on
// a missing body.
import { NextResponse } from "next/server";
import { addSuggestion, getDb } from "@/lib/db";

export async function GET() {
  return NextResponse.json(
    // Public read: newest 50 entries, no role check required.
    getDb().prepare("SELECT * FROM suggestions ORDER BY id DESC LIMIT 50").all()
  );
}

export async function POST(req: Request) {
  const input = await req.json().catch(() => null);
  if (!input) return NextResponse.json({ error: "body required" }, { status: 400 });
  // Decoy field: real visitors never fill it; bots that do get rejected here too.
  if (typeof input.hp === "string" && input.hp.trim() !== "") {
    return NextResponse.json({ ok: true }, { status: 201 });
  }
  const id = addSuggestion({
    title: input.title,
    summary: input.summary,
    kind: input.kind,
    country_code: input.country_code,
    tags: input.tags,
  });
  return NextResponse.json({ id, ok: true }, { status: 201 });
}
