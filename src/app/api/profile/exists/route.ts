import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const username = url.searchParams.get("username")?.trim().toLowerCase() || "";
  if (!username) return NextResponse.json({ exists: false });
  const row = getDb()
    .prepare("SELECT 1 FROM profiles WHERE lower(username) = ? LIMIT 1")
    .get(username);
  return NextResponse.json({ exists: !!row });
}
