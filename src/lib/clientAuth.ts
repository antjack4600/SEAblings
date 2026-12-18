/**
 * clientAuth.ts — client helper to attach the current Firebase ID token to API calls.
 * Returns an Authorization header value, or null if not signed in.
 */
import { getFirebaseAuth } from "@/firebase";

export async function authHeaders(extra?: Record<string, string>): Promise<Record<string, string>> {
  const headers: Record<string, string> = { ...(extra ?? {}) };
  const user = getFirebaseAuth().currentUser;
  if (user) {
    const token = await user.getIdToken();
    headers["authorization"] = `Bearer ${token}`;
  }
  return headers;
}
