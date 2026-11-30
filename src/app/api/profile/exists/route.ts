// Username availability check: GET /api/profile/exists?username=<name> -> { exists: boolean }.
// The input is trimmed and lower-cased and matched case-insensitively against the profiles
// table (lower(username) = ?) via @/lib/db; an empty username short-circuits to exists:false.
// Contract: always HTTP 200 with a JSON object; no auth or role check is performed.
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const username = url.searchParams.get("username")?.trim().toLowerCase() || "";
  if (!username) return NextResponse.json({ exists: false });
  // Case-insensitive lookup prevents duplicate-looking usernames from passing.
  const row = getDb()
    .prepare("SELECT 1 FROM profiles WHERE lower(username) = ? LIMIT 1")
    .get(username);
  return NextResponse.json({ exists: !!row });
}
