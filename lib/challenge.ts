import { addDays, parseDay } from "./dates";
import type { Challenge, ChallengeFeeling, Entry, Profile, WeightLog } from "./types";

/**
 * The 90-day habit challenge. It is about habits, one theme a week, and never
 * promises an amount of weight. The weight-loss pace it sets is the person's own
 * choice from the same safe paces as the profile.
 */
export const CHALLENGE_DAYS = 90;
export const CHECK_IN_DAYS = [30, 60, 90] as const;
export type CheckInDay = (typeof CHECK_IN_DAYS)[number];

/** Paces offered when joining, in kg a week. 0.5 is the default. */
export const CHALLENGE_PACES = [
  { kg: 0.25, label: "Gentle", detail: "about ¼ kg (½ lb) a week" },
  { kg: 0.5, label: "Steady", detail: "about ½ kg (1 lb) a week" },
  { kg: 0.75, label: "Faster", detail: "about ¾ kg (1½ lb) a week" },
];
export const DEFAULT_CHALLENGE_PACE = 0.5;

/** Start dates shared with the Facebook group, so people can do the 90 days together. Mondays. */
export const GROUP_STARTS = ["2027-01-04", "2027-04-12", "2027-07-12", "2027-10-11"];

/** The free Facebook group run from the My Weight Loss Journal Page. */
export const FACEBOOK_GROUP = "https://www.facebook.com/groups/29683600667926056";

export const SHARE_TAG = "#90DayHabitChallenge";
export const SITE = "myweightlossjournal.com";

export interface Theme {
  week: number;
  title: string;
  /** The habit to tick off each day this week. */
  habit: string;
  tip: string;
  link?: { href: string; label: string };
}

/** One habit theme a week. Week 13 covers the last six days, 85 to 90. */
export const THEMES: Theme[] = [
  {
    week: 1,
    title: "Start your journal",
    habit: "Write down everything I ate and drank today",
    tip: "Log honestly, including the small bites and drinks. Do your first weigh-in this week so you have a starting point.",
  },
  {
    week: 2,
    title: "Protein at every meal",
    habit: "Had a protein food with each meal",
    tip: "Eggs, yoghurt, fish, chicken, beans, lentils or tofu. Protein helps you feel full for longer.",
    link: { href: "/learn/protein-and-feeling-full", label: "Read: protein and feeling full" },
  },
  {
    week: 3,
    title: "Drinks: water first",
    habit: "Drank water first and kept sugary drinks and alcohol down",
    tip: "Start the day with a glass of water and aim for your 8 glasses. Cut back on sugary drinks and alcohol.",
    link: { href: "/learn/sugary-drinks", label: "Read: sugary drinks" },
  },
  {
    week: 4,
    title: "Step it up",
    habit: "Walked about 1,000 more steps than usual",
    tip: "Look at your daily average and add about 1,000 steps to it. A 10 minute walk after a meal is an easy way in.",
    link: { href: "/learn/moving-more", label: "Read: moving more" },
  },
  {
    week: 5,
    title: "Build a better plate",
    habit: "Filled half my plate with vegetables or salad",
    tip: "Half the plate vegetables or salad, a quarter protein and a quarter starchy food.",
    link: { href: "/learn/more-than-calories", label: "Read: more than calories" },
  },
  {
    week: 6,
    title: "Plan ahead",
    habit: "Planned tomorrow's meals and snacks",
    tip: "Pick a meal plan, make a shopping list, and decide on your snacks before you get hungry.",
    link: { href: "/journal/plans", label: "Open meal plans" },
  },
  {
    week: 7,
    title: "Sleep",
    habit: "Went to bed at my usual time",
    tip: "Keep a regular bedtime and wake time, and put screens away for the last half hour.",
    link: { href: "/learn/sleep-and-weight", label: "Read: sleep and weight" },
  },
  {
    week: 8,
    title: "Get stronger",
    habit: "Did a strength session, or moved more today",
    tip: "Aim for two strength sessions this week, such as sit-to-stands, wall press-ups or carrying shopping.",
    link: { href: "/learn/strength-exercise", label: "Read: strength exercise" },
  },
  {
    week: 9,
    title: "Weekends and eating out",
    habit: "Planned ahead for a meal out or the weekend",
    tip: "Look at the menu before you go, and decide on one treat rather than all of them.",
    link: { href: "/learn/eating-out", label: "Read: eating out" },
  },
  {
    week: 10,
    title: "Stress and emotional eating",
    habit: "Paused and checked if I was really hungry before eating",
    tip: "When you want to eat, wait five minutes and ask whether you are hungry, bored, tired or stressed.",
    link: { href: "/learn/emotional-eating", label: "Read: emotional eating" },
  },
  {
    week: 11,
    title: "Fibre and cooking at home",
    habit: "Cooked at home or added a high-fibre food",
    tip: "Wholegrains, beans, lentils, fruit and vegetables. Cooking at home lets you choose what goes in.",
    link: { href: "/journal/plans", label: "Open meal plans and recipes" },
  },
  {
    week: 12,
    title: "When the scale stalls",
    habit: "Kept my journal even though the scale did not move",
    tip: "Weight goes up and down from day to day. Look at the trend over weeks, and check your portions.",
    link: { href: "/learn/getting-past-a-plateau", label: "Read: getting past a plateau" },
  },
  {
    week: 13,
    title: "Life after day 90",
    habit: "Did one of the habits I am keeping after the challenge",
    tip: "Choose the three habits from these 90 days that helped you most, and make them your keep-going plan.",
    link: { href: "/learn/keeping-the-weight-off", label: "Read: keeping the weight off" },
  },
];

const daysBetween = (a: string, b: string) => Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 86_400_000);

/** The last day of the challenge, day 90. */
export const challengeEnd = (c: Pick<Challenge, "start">) => addDays(c.start, CHALLENGE_DAYS - 1);

/** The date that is day `n` of the challenge. */
export const challengeDate = (c: Pick<Challenge, "start">, n: number) => addDays(c.start, n - 1);

/** Which day of the challenge a date is: 1 to 90 inside it, below 1 before and above 90 after. */
export const dayOf = (c: Pick<Challenge, "start">, date: string) => daysBetween(c.start, date) + 1;

export const themeFor = (day: number) => THEMES[Math.min(THEMES.length, Math.max(1, Math.ceil(day / 7))) - 1];

export interface ChallengeStatus {
  phase: "upcoming" | "active" | "finished";
  /** 1 to 90 while active; 0 before, 90 after. */
  day: number;
  daysUntilStart: number;
  theme: Theme;
  /** The earliest check-in that is due and not yet done. */
  dueCheckIn: CheckInDay | null;
}

export function challengeStatus(c: Challenge, today: string): ChallengeStatus {
  const raw = dayOf(c, today);
  const phase = raw < 1 ? "upcoming" : raw > CHALLENGE_DAYS ? "finished" : "active";
  const day = Math.min(CHALLENGE_DAYS, Math.max(0, raw));
  const dueCheckIn = CHECK_IN_DAYS.find((n) => day >= n && !c.checkIns?.[String(n)]) ?? null;
  return { phase, day, daysUntilStart: Math.max(0, 1 - raw), theme: themeFor(Math.max(1, day)), dueCheckIn };
}

/** Finished means past day 90, or day 90 with the final check-in done. */
export const isComplete = (c: Challenge, today: string) =>
  dayOf(c, today) > CHALLENGE_DAYS || Boolean(c.checkIns?.["90"]);

export interface ChallengeSummary {
  /** Days of the challenge so far, up to 90. */
  daysSoFar: number;
  /** Days with any food written down. */
  daysLogged: number;
  /** Days the weekly habit was ticked off. */
  habitDays: number;
  /** Days with some exercise logged. */
  activeDays: number;
  weighIns: number;
  /** Change in kg since the start (negative is a loss), or null without a weigh-in in the challenge. */
  weightChangeKg: number | null;
  /** Change in waist in cm, or null without two measurements. */
  waistChangeCm: number | null;
  /** Average daily steps over the days with a count, or null. */
  averageSteps: number | null;
}

/** Sums up the challenge from its first day to `upTo` (inclusive), from the journal itself. */
export function challengeSummary(input: {
  challenge: Challenge;
  profile: Profile;
  entries: Entry[];
  weights: WeightLog[];
  upTo: string;
}): ChallengeSummary {
  const { challenge: c, profile, entries, weights } = input;
  const end = input.upTo < challengeEnd(c) ? input.upTo : challengeEnd(c);
  const inside = (d: string) => d >= c.start && d <= end;
  const daysSoFar = Math.max(0, Math.min(CHALLENGE_DAYS, dayOf(c, end)));

  const within = entries.filter((e) => inside(e.date));
  const daysLogged = new Set(within.filter((e) => e.kind === "food").map((e) => e.date)).size;
  const activeDays = new Set(within.filter((e) => e.kind === "exercise").map((e) => e.date)).size;
  const habitDays = Object.keys(c.done ?? {}).filter(inside).length;

  const ws = weights.filter((w) => inside(w.date)).sort((a, b) => a.date.localeCompare(b.date));
  const last = ws.at(-1);
  const weightChangeKg = last ? Math.round((last.kg - c.startKg) * 10) / 10 : null;

  const waists = Object.entries(profile.measurements ?? {})
    .filter(([d, m]) => inside(d) && typeof m.waist === "number")
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, m]) => m.waist as number);
  // A measurement in the week before the start counts as the starting waist.
  const before = Object.entries(profile.measurements ?? {})
    .filter(([d, m]) => d < c.start && d >= addDays(c.start, -7) && typeof m.waist === "number")
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, m]) => m.waist as number)
    .at(-1);
  const firstWaist = before ?? waists[0];
  const lastWaist = waists.at(-1);
  const waistChangeCm =
    firstWaist !== undefined && lastWaist !== undefined && (before !== undefined || waists.length > 1)
      ? Math.round((lastWaist - firstWaist) * 10) / 10
      : null;

  const steps = Object.entries(profile.steps ?? {}).filter(([d, n]) => inside(d) && typeof n === "number" && n > 0);
  const averageSteps = steps.length ? Math.round(steps.reduce((s, [, n]) => s + n, 0) / steps.length) : null;

  return { daysSoFar, daysLogged, habitDays, activeDays, weighIns: ws.length, weightChangeKg, waistChangeCm, averageSteps };
}

export const FEELINGS: { id: ChallengeFeeling; label: string; reply: string }[] = [
  {
    id: "good",
    label: "Going well",
    reply: "Great. Keep doing what is working, and pick one habit from this month to make automatic.",
  },
  {
    id: "okay",
    label: "Getting there",
    reply: "That is how most people find it. Choose the one theme that felt easiest and keep that going every day.",
  },
  {
    id: "hard",
    label: "Finding it hard",
    reply: "That is normal, and you are still here. Make it smaller: just write down one meal a day this week. Ask your coach or the group for ideas.",
  },
];

/** Plain text for sharing, without any weight unless the person chose to include it. */
export function shareText(s: ChallengeSummary, opts: { finished: boolean; day: number; weight?: string | null }) {
  const lines = [
    opts.finished ? "I finished the 90-day habit challenge!" : `Day ${opts.day} of my 90-day habit challenge.`,
    `${s.daysLogged} days journal kept · ${s.habitDays} habit days ticked off`,
  ];
  if (s.activeDays) lines.push(`${s.activeDays} active days`);
  if (opts.weight) lines.push(opts.weight);
  lines.push(`${SHARE_TAG} · ${SITE}`);
  return lines.join("\n");
}
