/**
 * apiGuard.ts — small server-side guards for API routes.
 * Responsibility: provide best-effort in-memory rate limiting and basic input
 * helpers (body size limit, string clamping). Not a replacement for
 * infrastructure rate limiting; it reduces casual abuse in the standalone app.
 * Exported API: rateLimit(), readJsonBody(), clampString(), isHttpsUrl(), sameOrigin().
 */
import { NextResponse } from "next/server";

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, limit: number, windowMs: number): NextResponse | null {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }
  b.count += 1;
  if (b.count > limit) {
    return NextResponse.json({ error: "Too many requests. Please slow down." }, { status: 429 });
  }
  return null;
}

export async function readJsonBody(req: Request, maxBytes = 20_000): Promise<unknown> {
  const text = await req.text();
  if (text.length > maxBytes) throw new Error("BODY_TOO_LARGE");
  if (!text) return null;
  return JSON.parse(text);
}

export function clampString(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (!s) return null;
  return s.slice(0, max);
}

export function isHttpsUrl(v: string): boolean {
  try {
    const u = new URL(v);
    return u.protocol === "https:";
  } catch {
    return false;
  }
}

export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser/ same-origin server calls
  const host = req.headers.get("host");
  if (!host) return false;
  try {
    const o = new URL(origin);
    return o.host === host;
  } catch {
    return false;
  }
}
