import { NextResponse } from "next/server";
import { gymReport } from "@/lib/affiliates";
import { isOwner } from "@/lib/membership";
import { verifyRequest } from "@/lib/verify-token";

export const dynamic = "force-dynamic";

/** What each partner gym has earned, by month. For the site owner only. */
export async function GET(req: Request) {
  const uid = await verifyRequest(req);
  if (!uid || !(await isOwner(uid))) return NextResponse.json({ error: "Not available." }, { status: 403 });
  try {
    return NextResponse.json({ gyms: await gymReport() }, { headers: { "cache-control": "no-store" } });
  } catch (err) {
    console.error("Gym report failed:", (err as Error).message);
    return NextResponse.json({ error: "The report could not be loaded." }, { status: 503 });
  }
}
