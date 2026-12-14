import { NextResponse } from "next/server";
import { listMediaAssets } from "@workspace/db";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const assets = await listMediaAssets();
  return NextResponse.json({ ok: true, assets });
}
