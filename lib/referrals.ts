import type Stripe from "stripe";
import { admin } from "./admin";
import { getMembership, stripe } from "./membership";
import { REFERRAL_CAP, REFERRAL_CREDIT, type ReferralView } from "./membership-shared";

/**
 * Invite a friend. Server only.
 *
 * Every member can have one invite code, kept in `referralCodes/{code}` ({ uid }) and on their
 * membership record. A friend who opens /join/CODE and starts a membership gets the longer free
 * trial, and their subscription carries `referrer` in its metadata. When the friend's first
 * real payment goes through (the invoice.paid webhook), the member gets REFERRAL_CREDIT as Stripe
 * customer credit, which Stripe takes off their next payment. Each friend is recorded once in
 * `referrals/{friendUid}`, so a friend can only ever earn one credit.
 */

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I, which are easy to mix up

function newCode() {
  let c = "";
  for (let i = 0; i < 8; i++) c += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return c;
}

/** The member's invite code, made the first time they ask for it. */
export async function inviteCodeFor(uid: string): Promise<string | null> {
  const a = admin();
  if (!a) return null;
  const mine = a.db.collection("memberships").doc(uid);
  const existing = (await mine.get()).get("referralCode") as string | undefined;
  if (existing) return existing;
  for (let i = 0; i < 5; i++) {
    const code = newCode();
    try {
      // create() fails if the code is already taken, so two members never share one.
      await a.db.collection("referralCodes").doc(code).create({ uid, createdAt: Date.now() });
      await mine.set({ referralCode: code }, { merge: true });
      return code;
    } catch {
      /* taken: try another */
    }
  }
  return null;
}

/** The member who owns an invite code, or null if the code is not real. */
export async function referrerOf(code: string | undefined | null): Promise<string | null> {
  const a = admin();
  const c = (code ?? "").trim().toUpperCase();
  if (!a || !/^[A-Z0-9]{6,12}$/.test(c)) return null;
  const snap = await a.db.collection("referralCodes").doc(c).get();
  return (snap.get("uid") as string | undefined) ?? null;
}

/** Records that a friend started a trial through an invite, for the member's count. */
export async function noteInvitedTrial(friendUid: string, referrer: string) {
  const a = admin();
  if (!a) return;
  const r = a.db.collection("referrals").doc(friendUid);
  // Never overwrite a credit that has already been given.
  await a.db.runTransaction(async (t) => {
    if ((await t.get(r)).exists) return;
    t.set(r, { referrer, status: "trial", startedAt: Date.now() });
  });
}

/** How the member's invites are going. */
export async function referralView(uid: string, eligible: boolean): Promise<ReferralView> {
  const a = admin();
  if (!a || !eligible) return { available: false, credited: 0, waiting: 0 };
  const [code, list] = await Promise.all([
    inviteCodeFor(uid),
    a.db.collection("referrals").where("referrer", "==", uid).get(),
  ]);
  let credited = 0;
  let waiting = 0;
  for (const d of list.docs) {
    const s = d.get("status");
    if (s === "credited") credited++;
    else if (s === "trial") waiting++;
  }
  return { available: Boolean(code), code: code ?? undefined, credited, waiting };
}

const YEAR_MS = 365 * 86_400_000;

/**
 * Called for every paid invoice. Gives the referring member their credit when an invited
 * friend makes their first real payment. Safe to run more than once for the same invoice:
 * Stripe may send a webhook again, and the credit uses an idempotency key.
 */
export async function creditReferrer(invoice: Stripe.Invoice) {
  const s = stripe();
  const a = admin();
  if (!s || !a || invoice.amount_paid <= 0) return;
  const details = invoice.parent?.subscription_details;
  const friendUid = details?.metadata?.uid;
  const referrer = details?.metadata?.referrer;
  if (!friendUid || !referrer || friendUid === referrer) return;

  const r = a.db.collection("referrals").doc(friendUid);
  const prior = (await r.get()).data();
  if (prior && prior.status !== "trial" && prior.status !== "pending") return; // already credited, or capped

  const member = await getMembership(referrer);
  if (!member.customerId) {
    await r.set({ referrer, status: "no-member", invoice: invoice.id, at: Date.now() }, { merge: true });
    return;
  }

  // At most REFERRAL_CAP credits in any 12 months.
  const recent = await a.db
    .collection("referrals")
    .where("referrer", "==", referrer)
    .where("status", "==", "credited")
    .get();
  const inYear = recent.docs.filter((d) => Date.now() - Number(d.get("creditedAt") ?? 0) < YEAR_MS).length;
  if (inYear >= REFERRAL_CAP && prior?.status !== "pending") {
    await r.set({ referrer, status: "cap", invoice: invoice.id, at: Date.now() }, { merge: true });
    return;
  }

  await r.set({ referrer, status: "pending", invoice: invoice.id }, { merge: true });
  const customer = await s.customers.retrieve(member.customerId);
  const currency = ("currency" in customer && customer.currency) || "gbp";
  await s.customers.createBalanceTransaction(
    member.customerId,
    {
      amount: -REFERRAL_CREDIT.pence,
      currency,
      description: `Invite a friend: ${REFERRAL_CREDIT.label} credit`,
      metadata: { friend: friendUid },
    },
    { idempotencyKey: `referral-credit-${friendUid}` },
  );
  await r.set({ status: "credited", creditedAt: Date.now() }, { merge: true });
}
