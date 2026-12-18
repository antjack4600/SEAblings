// Suggestion box API: GET returns the 50 most recent suggestions; POST records a new one.
// POST is public (honeypot + rate limit + size limits). GET is public.
import { NextResponse } from "next/server";
import { addSuggestion, getDb } from "@/lib/db";
import { rateLimit, clampString } from "@/lib/apiGuard";

export async function GET() {
  return NextResponse.json(
    getDb().prepare("SELECT * FROM suggestions ORDER BY id DESC LIMIT 50").all()
  );
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = rateLimit(`suggestions:${ip}`, 10, 60_000);
  if (rl) return rl;

  const input = await req.json().catch(() => null);
  if (!input) return NextResponse.json({ error: "body required" }, { status: 400 });
  if (typeof (input as Record<string, unknown>).hp === "string" && ((input as Record<string, unknown>).hp as string).trim() !== "") {
    return NextResponse.json({ ok: true }, { status: 201 });
  }
  const id = addSuggestion({
    title: clampString((input as Record<string, unknown>).title, 200) ?? undefined,
    summary: clampString((input as Record<string, unknown>).summary, 2000) ?? undefined,
    kind: clampString((input as Record<string, unknown>).kind, 40) as never,
    country_code: clampString((input as Record<string, unknown>).country_code, 40) ?? undefined,
    tags: clampString((input as Record<string, unknown>).tags, 200) ?? undefined,
  });
  return NextResponse.json({ id, ok: true }, { status: 201 });
}
