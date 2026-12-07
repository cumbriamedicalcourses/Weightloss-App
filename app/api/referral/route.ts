import { NextResponse } from "next/server";
import { membershipView } from "@/lib/membership";
import { referralView } from "@/lib/referrals";
import { verifyRequest } from "@/lib/verify-token";

export const dynamic = "force-dynamic";

/** The signed-in member's invite link and how many friends have joined through it. */
export async function GET(req: Request) {
  const uid = await verifyRequest(req);
  if (!uid) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  try {
    const v = await membershipView(uid);
    // Only people with their own paid or trial membership can invite: the credit goes on their Stripe account.
    const eligible = v.required && v.access && v.canManage && !v.free;
    return NextResponse.json(await referralView(uid, eligible), { headers: { "cache-control": "no-store" } });
  } catch (err) {
    console.error("Invites could not be read:", (err as Error).message);
    return NextResponse.json({ error: "Your invite link could not be loaded." }, { status: 503 });
  }
}
