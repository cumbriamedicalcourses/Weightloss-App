import { NextResponse } from "next/server";
import { admin } from "@/lib/admin";
import { getMembership, launchOfferLive, priceFor, siteUrl, stripe } from "@/lib/membership";
import { trialDaysFor, type Plan } from "@/lib/membership-shared";
import { noteInvitedTrial, referrerOf } from "@/lib/referrals";
import { noteGymSignup } from "@/lib/affiliates";
import { gymBySlug } from "@/lib/gyms";
import { verifyRequest } from "@/lib/verify-token";

/**
 * Starts Stripe Checkout for the chosen plan. The card is taken at the start
 * and the first payment comes when the free trial ends (7 days, or 30 for book
 * owners and friends invited by a member), unless the person has had a free trial before.
 */
export async function POST(req: Request) {
  const uid = await verifyRequest(req);
  if (!uid) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

  const s = stripe();
  const a = admin();
  const body = (await req.json().catch(() => ({}))) as { plan?: Plan; offer?: string; invite?: string; gym?: string };
  const plan: Plan = body.plan === "yearly" ? "yearly" : "monthly";
  const price = priceFor(plan);
  if (!s || !a || !price) {
    return NextResponse.json({ error: "Payments are not set up yet. Please try again later." }, { status: 503 });
  }

  try {
    const [m, user, inviter] = await Promise.all([getMembership(uid), a.auth.getUser(uid), referrerOf(body.invite)]);
    // A member's invite counts only for someone starting their first membership, and never for themselves.
    // A partner gym's page counts for someone starting their first membership. It takes the place
    // of a friend's invite, so one sign-up never earns both a gym commission and a friend's credit.
    const gymPage = gymBySlug(body.gym);
    const gym = gymPage && gymPage.active !== false && !m.trialUsed ? gymPage : null;
    const referrer = !gym && inviter && inviter !== uid && !m.trialUsed ? inviter : null;
    // Book owners and invited friends get a longer free trial. Still only one free trial per person.
    const trialDays = trialDaysFor(body.offer === "book" ? "book" : referrer || gym ? "friend" : null);
    const base = siteUrl(req);
    // The January launch offer: the yearly plan's first year at £59.99, through a Stripe coupon that
    // takes £20 off. It lasts 3 months from sign-up, which covers the first yearly payment after any
    // free trial (up to 30 days) but not the renewal a year later. Checkout allows either a coupon or
    // a promotion code box, not both, so the box is hidden while the offer applies.
    const launch = plan === "yearly" && launchOfferLive();
    const session = await s.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price, quantity: 1 }],
      client_reference_id: uid,
      ...(m.customerId ? { customer: m.customerId } : { customer_email: user.email ?? undefined }),
      subscription_data: {
        metadata: {
          uid,
          ...(body.offer === "book" ? { offer: "book" } : {}),
          ...(referrer ? { referrer } : {}),
          ...(gym ? { gym: gym.slug } : {}),
          ...(launch ? { launch: "1" } : {}),
        },
        ...(m.trialUsed ? {} : { trial_period_days: trialDays }),
      },
      payment_method_collection: "always",
      ...(launch
        ? { discounts: [{ coupon: process.env.STRIPE_LAUNCH_COUPON as string }] }
        : { allow_promotion_codes: true }),
      success_url: `${base}/journal/membership?welcome=1`,
      cancel_url: `${base}/journal/membership`,
    });
    if (referrer) await noteInvitedTrial(uid, referrer).catch(() => undefined);
    if (gym) await noteGymSignup(uid, gym.slug).catch(() => undefined);
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Checkout could not start:", (err as Error).message);
    return NextResponse.json({ error: "The payment page could not be opened. Please try again." }, { status: 502 });
  }
}
