/** Membership facts that both the browser and the server use. */

export type Plan = "monthly" | "yearly";

export const TRIAL_DAYS = 7;
/** Longer free trial for people who bought the paperback and came through the QR code on its cover (myweightlossjournal.com/book). */
export const BOOK_TRIAL_DAYS = 30;

export type Offer = "book";

export const trialDaysFor = (offer?: Offer | null) => (offer === "book" ? BOOK_TRIAL_DAYS : TRIAL_DAYS);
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

export interface MembershipView {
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
