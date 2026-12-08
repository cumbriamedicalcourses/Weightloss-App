import { NextResponse } from "next/server";
import { verifyRequest } from "@/lib/verify-token";
import { isOwner } from "@/lib/membership";
import { fatsecretCheck } from "@/lib/fatsecret";

/**
 * Owner-only setup check for FatSecret: shows this server's outgoing IP address
 * (to allow in the FatSecret console), whether a token can be had, and which
 * search the plan allows. Opened from /journal/fatsecret-check.
 */
export async function GET(req: Request) {
  const uid = await verifyRequest(req);
  if (!uid || !(await isOwner(uid))) return NextResponse.json({ error: "Only the site owner can open this." }, { status: 403 });
  let serverIp = "unknown";
  try {
    const res = await fetch("https://api.ipify.org?format=json", { signal: AbortSignal.timeout(5_000) });
    serverIp = ((await res.json()) as { ip?: string }).ip ?? "unknown";
  } catch {
    // The check still runs without it.
  }
  return NextResponse.json({ serverIp, ...(await fatsecretCheck()) });
}
