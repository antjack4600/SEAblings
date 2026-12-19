import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/authServer";
import { exportUserData } from "@/lib/db";
import { rateLimit } from "@/lib/apiGuard";

export async function GET(req: Request) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.res;
  const rl = rateLimit(`export:${auth.user.uid}`, 5, 60_000);
  if (rl) return rl;
  const data = exportUserData(auth.user.uid);
  return NextResponse.json(data, { headers: { "content-disposition": "attachment; filename=seablings-my-data.json" } });
}
