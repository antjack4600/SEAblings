/**
 * authServer.ts — server-side Firebase ID token verification for API routes.
 * Responsibility: verify a bearer ID token sent by the client and return the
 * trusted identity (uid, email, email_verified). This replaces trusting
 * client-supplied uid/email in request bodies.
 * Exported API: requireAuth(req), AuthIdentity, AuthError.
 * Invariants: verification is done against Google's Identity Toolkit endpoint
 * using the project's public web API key (no service account needed). A token
 * is accepted only if Google confirms it and returns a localId. Callers must
 * reject the request when this returns an error.
 */
import { NextResponse } from "next/server";

export type AuthIdentity = { uid: string; email: string | null; emailVerified: boolean };
export type AuthResult = { ok: true; user: AuthIdentity } | { ok: false; res: NextResponse };

function getApiKey(): string | null {
  return process.env.NEXT_PUBLIC_FIREBASE_API_KEY || process.env.FIREBASE_WEB_API_KEY || null;
}

export async function requireAuth(req: Request): Promise<AuthResult> {
  const header = req.headers.get("authorization") || "";
  const m = header.match(/^Bearer\s+(.+)$/i);
  const idToken = m?.[1]?.trim();
  if (!idToken) {
    return { ok: false, res: NextResponse.json({ error: "Authentication required" }, { status: 401 }) };
  }
  const apiKey = getApiKey();
  if (!apiKey) {
    return { ok: false, res: NextResponse.json({ error: "Server auth not configured" }, { status: 500 }) };
  }
  try {
    const r = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ idToken }),
        cache: "no-store",
      },
    );
    if (!r.ok) {
      return { ok: false, res: NextResponse.json({ error: "Invalid or expired session" }, { status: 401 }) };
    }
    const data = (await r.json()) as { users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }> };
    const u = data.users?.[0];
    if (!u?.localId) {
      return { ok: false, res: NextResponse.json({ error: "Invalid or expired session" }, { status: 401 }) };
    }
    return { ok: true, user: { uid: u.localId, email: u.email ?? null, emailVerified: !!u.emailVerified } };
  } catch {
    return { ok: false, res: NextResponse.json({ error: "Auth verification failed" }, { status: 401 }) };
  }
}
