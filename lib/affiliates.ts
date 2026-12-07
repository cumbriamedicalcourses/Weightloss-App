import type Stripe from "stripe";
import { admin } from "./admin";
import { stripe } from "./membership";
import { GYMS, gymBySlug, gymRateAt } from "./gyms";

/**
 * Gym commission. Server only.
 *
 * Checkout puts `gym` in the subscription's metadata. Every paid invoice of such a
 * subscription is recorded in `gymEarnings/{invoiceId}` with the commission due. A refund
 * (the charge.refunded webhook) takes the refunded share back off, so nothing is paid on
 * money that was returned. Sign-ups are kept in `gymSignups/{uid}`.
 */

const MONTH_MS = (365.25 / 12) * 86_400_000;

export async function noteGymSignup(uid: string, gym: string) {
  const a = admin();
  if (!a) return;
  const r = a.db.collection("gymSignups").doc(uid);
  await a.db.runTransaction(async (t) => {
    if ((await t.get(r)).exists) return;
    t.set(r, { gym, at: Date.now() });
  });
}

export async function recordGymPayment(invoice: Stripe.Invoice) {
  const a = admin();
  const s = stripe();
  const details = invoice.parent?.subscription_details;
  const slug = details?.metadata?.gym;
  if (!a || !s || !slug || invoice.amount_paid <= 0 || !invoice.id) return;
  const gym = gymBySlug(slug);
  if (!gym) {
    console.error("Payment for an unknown gym:", slug, invoice.id);
    return;
  }
  const subId = typeof details.subscription === "string" ? details.subscription : details.subscription.id;
  const sub = await s.subscriptions.retrieve(subId);
  // Months counted from when the membership's first payment was due (the end of the free trial).
  const startMs = (sub.trial_end ?? sub.start_date) * 1000;
  const paidMs = (invoice.status_transitions?.paid_at ?? invoice.created) * 1000;
  const monthsIn = Math.max(0, Math.floor((paidMs - startMs) / MONTH_MS));
  const rate = gymRateAt(gym, monthsIn);
  const r = a.db.collection("gymEarnings").doc(invoice.id);
  if ((await r.get()).exists) return; // Stripe can send the same event twice
  await r.set({
    gym: gym.slug,
    uid: details.metadata?.uid ?? null,
    subscription: subId,
    paidAt: paidMs,
    month: new Date(paidMs).toISOString().slice(0, 7),
    currency: invoice.currency,
    paid: invoice.amount_paid,
    refunded: 0,
    rate,
    commission: Math.round((invoice.amount_paid * rate) / 100),
  });
}

/** Takes refunded money back off the gym's commission. */
export async function recordGymRefund(charge: Stripe.Charge) {
  const a = admin();
  const s = stripe();
  const pi = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
  if (!a || !s || !pi) return;
  const found = await s.invoicePayments.list({ payment: { type: "payment_intent", payment_intent: pi }, limit: 1 });
  const inv = found.data[0]?.invoice;
  const invoiceId = typeof inv === "string" ? inv : inv?.id;
  if (!invoiceId) return;
  const r = a.db.collection("gymEarnings").doc(invoiceId);
  const snap = await r.get();
  if (!snap.exists) return;
  const paid = Number(snap.get("paid"));
  const rate = Number(snap.get("rate"));
  const refunded = Math.min(paid, charge.amount_refunded);
  await r.update({ refunded, commission: Math.round(((paid - refunded) * rate) / 100) });
}

export interface GymMonth {
  month: string;
  payments: number;
  paid: number;
  refunded: number;
  commission: number;
}

export interface GymReport {
  slug: string;
  name: string;
  rate: string;
  signups: number;
  payingNow: number;
  months: GymMonth[];
  totalCommission: number;
}

/** Earnings per gym and month, for the owner's affiliates page. Amounts in pence. */
export async function gymReport(): Promise<GymReport[]> {
  const a = admin();
  if (!a) return [];
  const [earn, signups] = await Promise.all([a.db.collection("gymEarnings").get(), a.db.collection("gymSignups").get()]);
  const out = new Map<string, GymReport>();
  const slugs = new Set([...GYMS.map((g) => g.slug), ...earn.docs.map((d) => String(d.get("gym")))]);
  for (const slug of slugs) {
    const g = gymBySlug(slug);
    out.set(slug, {
      slug,
      name: g?.name ?? slug,
      rate: g ? (g.introRate !== undefined && g.introMonths ? `${g.introRate}% for ${g.introMonths} months, then ${g.rate}%` : `${g.rate}%`) : "?",
      signups: signups.docs.filter((d) => d.get("gym") === slug).length,
      payingNow: 0,
      months: [],
      totalCommission: 0,
    });
  }
  const recentSubs = new Map<string, Set<string>>();
  const cutoff = Date.now() - 40 * 86_400_000;
  for (const d of earn.docs) {
    const rep = out.get(String(d.get("gym")));
    if (!rep) continue;
    const month = String(d.get("month"));
    let m = rep.months.find((x) => x.month === month);
    if (!m) rep.months.push((m = { month, payments: 0, paid: 0, refunded: 0, commission: 0 }));
    m.payments++;
    m.paid += Number(d.get("paid"));
    m.refunded += Number(d.get("refunded"));
    m.commission += Number(d.get("commission"));
    rep.totalCommission += Number(d.get("commission"));
    if (Number(d.get("paidAt")) > cutoff) {
      const set = recentSubs.get(rep.slug) ?? new Set();
      set.add(String(d.get("subscription")));
      recentSubs.set(rep.slug, set);
    }
  }
  for (const rep of out.values()) {
    rep.months.sort((x, y) => y.month.localeCompare(x.month));
    rep.payingNow = recentSubs.get(rep.slug)?.size ?? 0;
  }
  return [...out.values()];
}
