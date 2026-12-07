/**
 * Gym partners (affiliates). Each gym has its own page, myweightlossjournal.com/gym/SLUG,
 * which its poster's QR code points to. People who start a membership through it get a
 * month free, and the gym earns commission on their payments for as long as they stay.
 *
 * To add a gym, add one entry to GYMS below. Rates are percentages of each payment.
 * `introRate` and `introMonths`, when set, give a higher rate for the first months of each
 * membership, after which `rate` applies.
 */
export interface Gym {
  slug: string;
  name: string;
  /** Town or area, shown under the name. */
  area?: string;
  rate: number;
  introRate?: number;
  introMonths?: number;
  /** False hides the page and stops new sign-ups. Earnings already made are still counted. */
  active?: boolean;
}

export const GYMS: Gym[] = [];

/** Default terms for a new gym partner. */
export const DEFAULT_GYM_RATE = 10;

export const gymBySlug = (slug: string | null | undefined) => {
  const s = (slug ?? "").trim().toLowerCase();
  return GYMS.find((g) => g.slug === s) ?? null;
};

export const gymLink = (slug: string) => `https://myweightlossjournal.com/gym/${slug}`;

/** The commission rate, as a percentage, for a payment made `monthsIn` whole months after the membership started. */
export function gymRateAt(g: Gym, monthsIn: number) {
  return g.introRate !== undefined && g.introMonths && monthsIn < g.introMonths ? g.introRate : g.rate;
}
