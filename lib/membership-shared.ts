/** Membership facts that both the browser and the server use. */

export type Plan = "monthly" | "yearly";

export const TRIAL_DAYS = 7;
/** Longer free trial for people who bought the paperback and came through the QR code on its cover (myweightlossjournal.com/book). */
export const BOOK_TRIAL_DAYS = 30;

/** Free trial for someone who joins through a member's invite link (myweightlossjournal.com/join/CODE). */
export const FRIEND_TRIAL_DAYS = 30;

export type Offer = "book" | "friend";

export const trialDaysFor = (offer?: Offer | null) =>
  offer === "book" ? BOOK_TRIAL_DAYS : offer === "friend" ? FRIEND_TRIAL_DAYS : TRIAL_DAYS;

/**
 * Invite a friend: the member gets this much off their next payment, as Stripe account credit,
 * once the friend makes their first payment. At most REFERRAL_CAP credits in any 12 months.
 */
export const REFERRAL_CREDIT = { pence: 500, label: "£5" };
export const REFERRAL_CAP = 16;

/** The invite page for a member's code. */
export const inviteLink = (code: string) => `https://myweightlossjournal.com/join/${code}`;

/** What a member sees about their invites. `available` is false for people without a paid or trial membership. */
export interface ReferralView {
  available: boolean;
  code?: string;
  /** Friends whose first payment earned the member a credit. */
  credited: number;
  /** Friends who have started a free trial through the link and not paid yet. */
  waiting: number;
}
export const GUARANTEE_DAYS = 30;

/**
 * Prices as shown in the app. Checkout shows the real amount, in the visitor's currency where one is set up.
 * The amounts here must match the live Stripe prices in STRIPE_PRICE_MONTHLY and STRIPE_PRICE_YEARLY.
 * Planned for later markets (not set up in Stripe yet): US $12.99 / $99.99, EU €10.99 / €89.99.
 */
export const PLANS: { id: Plan; name: string; price: string; per: string; note: string }[] = [
  { id: "monthly", name: "Monthly", price: "£9.99", per: "a month", note: "Cancel at any time" },
  { id: "yearly", name: "Yearly", price: "£79.99", per: "a year", note: "Works out at £6.67 a month. Save 33%" },
];

/**
 * January launch offer: the yearly plan's first year at £59.99 instead of £79.99 for anyone who starts
 * a yearly membership between these dates (UK time). It switches itself on and off by date, and only
 * when the Stripe coupon is set up (STRIPE_LAUNCH_COUPON). Renewals are at the normal yearly price.
 */
export const LAUNCH_OFFER = {
  from: "2026-12-26",
  until: "2027-01-31",
  untilLabel: "31 January",
  price: "£59.99",
  saving: "£20",
};

/** Whether today is inside the offer's dates. UK winter time is UTC, so the dates are read as UTC days. */
export function launchDatesActive(now = Date.now()) {
  return now >= Date.parse(`${LAUNCH_OFFER.from}T00:00:00Z`) && now <= Date.parse(`${LAUNCH_OFFER.until}T23:59:59Z`);
}

/** One sentence about the offer, for pages that list the prices. */
export const LAUNCH_OFFER_LINE = `Launch offer: start a yearly membership by ${LAUNCH_OFFER.untilLabel} and your first year is ${LAUNCH_OFFER.price}. After that it renews at £79.99 a year until you cancel.`;

/** The plans to show, with the yearly plan's launch price while the offer runs. */
export function plansFor(launch: boolean): typeof PLANS {
  if (!launch) return PLANS;
  return PLANS.map((p) =>
    p.id === "yearly"
      ? {
          ...p,
          price: LAUNCH_OFFER.price,
          per: "for your first year",
          note: `Start by ${LAUNCH_OFFER.untilLabel}. Then £79.99 a year`,
        }
      : p,
  );
}

export interface MembershipView {
  /** True while the yearly launch offer can be taken at checkout. */
  launchOffer: boolean;
  /** The person's own yearly membership was started on the launch offer. */
  onLaunchOffer: boolean;
  /** False until membership is switched on, when everyone has full access. */
  required: boolean;
  access: boolean;
  /** On the free access list, such as the owner's own account. */
  free: boolean;
  /** Unix seconds when free access ends, for app testers. Null when it does not end. */
  freeUntil: number | null;
  status: string;
  plan: Plan | null;
  /** Unix seconds. */
  trialEnd: number | null;
  periodEnd: number | null;
  cancelAtPeriodEnd: boolean;
  canManage: boolean;
  trialAvailable: boolean;
  trialDays: number;
}
