import { addDays, dayKey, parseDay } from "./dates";
import { EXTRA_BREASTFEEDING, EXTRA_LATE, MAINS, SNACKS, DAY_SNACKS, type Row } from "./data/maternity-plans";
import type { MainMeal, PlanItem, PlanMeal, Swaps } from "./plans";
import type { Profile } from "./types";

// Energy figures from SACN, Nutrition and maternal weight outcomes (2026), which
// keeps the 2011 dietary reference values: about 200 kcal (0.8 MJ, 191 kcal) a
// day more in the last 3 months of pregnancy, and about 330 kcal a day more while
// exclusively breastfeeding in the first 6 months. SACN advises against
// intentional weight loss in pregnancy.

/** The healthy eating plans are built at about this many calories a day. */
export const PREGNANCY_KCAL = 2000;
export const LATE_PREGNANCY_EXTRA = 200;
export const BREASTFEEDING_EXTRA = 330;
/** While breastfeeding the target never goes below this. */
export const BREASTFEEDING_FLOOR = 1800;
/** The fastest loss the journal plans for while breastfeeding, in kg a week. */
export const BREASTFEEDING_MAX_PACE = 0.5;
/** Weight loss is only planned from 6 weeks after the birth, after the postnatal check. */
export const BREASTFEEDING_WAIT_DAYS = 42;
/** The last 3 months of pregnancy, counted back from the due date. */
const LATE_DAYS = 91;

export const isPregnant = (p: Pick<Profile, "maternity"> | null | undefined) => p?.maternity === "pregnant";
export const isBreastfeeding = (p: Pick<Profile, "maternity"> | null | undefined) => p?.maternity === "breastfeeding";

const daysUntil = (from: string, to: string) => Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / 86_400_000);

/** True in the last 3 months of pregnancy, when a due date is known. */
export function latePregnancy(p: Pick<Profile, "maternity" | "dueDate">, today = dayKey()) {
  return isPregnant(p) && !!p.dueDate && daysUntil(today, p.dueDate) <= LATE_DAYS;
}

/** The day from which gentle weight loss can be planned while breastfeeding, or null without a birth date. */
export function breastfeedingLossFrom(p: Pick<Profile, "babyBorn">) {
  return p.babyBorn ? addDays(p.babyBorn, BREASTFEEDING_WAIT_DAYS) : null;
}

/**
 * The weekly pace the journal may use, given pregnancy or breastfeeding: none
 * while pregnant, none in the first 6 weeks after the birth, and no more than
 * half a kilogram a week after that. Anyone else keeps the pace they chose.
 */
export function allowedPace(p: Pick<Profile, "maternity" | "babyBorn">, pace: number, today = dayKey()) {
  if (isPregnant(p)) return 0;
  if (isBreastfeeding(p)) {
    const from = breastfeedingLossFrom(p);
    if (!from || today < from) return 0;
    return Math.min(pace, BREASTFEEDING_MAX_PACE);
  }
  return pace;
}

/** Calories a day while pregnant: the plan's 2,000, plus 200 in the last 3 months. */
export function pregnancyTarget(p: Pick<Profile, "maternity" | "dueDate">, today = dayKey()) {
  return PREGNANCY_KCAL + (latePregnancy(p, today) ? LATE_PREGNANCY_EXTRA : 0);
}

// ---- The healthy eating plans ----

export type Cuisine = "western" | "indian";
export type MaternityDiet = "any" | "vegetarian";
export type Stage = "early" | "late" | "breastfeeding";
export type Milk = "semi" | "whole";

export const CUISINES: { id: Cuisine; label: string }[] = [
  { id: "western", label: "Western" },
  { id: "indian", label: "Indian" },
];
export const MATERNITY_DIETS: { id: MaternityDiet; label: string }[] = [
  { id: "any", label: "Non-vegetarian" },
  { id: "vegetarian", label: "Vegetarian" },
];
export const STAGES: { id: Stage; label: string }[] = [
  { id: "early", label: "Pregnant, first 6 months" },
  { id: "late", label: "Pregnant, last 3 months" },
  { id: "breastfeeding", label: "Breastfeeding" },
];
export const MILKS: { id: Milk; label: string }[] = [
  { id: "semi", label: "Semi-skimmed milk" },
  { id: "whole", label: "Whole milk" },
];

/** The stage that fits a profile, for the plan to open on. */
export function stageFor(p: Pick<Profile, "maternity" | "dueDate"> | null | undefined, today = dayKey()): Stage {
  if (isBreastfeeding(p)) return "breastfeeding";
  return p && latePregnancy(p, today) ? "late" : "early";
}

// Whole milk (CoFID 12-596) against semi-skimmed (12-313), per gram.
const WHOLE_EXTRA = { calories: (63 - 46) / 100, fat: (3.6 - 1.7) / 100 };

function toItem([name, portion, calories, protein, carbs, fat, milkG]: Row, milk: Milk): PlanItem {
  if (milk === "semi" || !milkG) return { name, portion, calories, protein, carbs, fat };
  return {
    name,
    portion: portion.replace(/semi-skimmed milk/g, "whole milk"),
    calories: Math.round((calories + milkG * WHOLE_EXTRA.calories) / 5) * 5,
    protein,
    carbs,
    fat: Math.round(fat + milkG * WHOLE_EXTRA.fat),
  };
}

const planKey = (cuisine: Cuisine, diet: MaternityDiet) => `${cuisine}-${diet}`;

/** The seven dishes a meal can be swapped between. */
export function maternityOptions(cuisine: Cuisine, diet: MaternityDiet, meal: MainMeal, milk: Milk = "semi"): PlanItem[] {
  return MAINS[planKey(cuisine, diet)][meal].map((r) => toItem(r, milk));
}

/** The meals for one day (0 = Monday) of a healthy eating plan, with any swaps applied. */
export function maternityDay(
  cuisine: Cuisine,
  diet: MaternityDiet,
  stage: Stage,
  day: number,
  swaps: Swaps = {},
  milk: Milk = "semi",
): PlanMeal[] {
  const key = planKey(cuisine, diet);
  const mains = MAINS[key];
  const main = (meal: MainMeal) => toItem(mains[meal][swaps[meal] ?? day] ?? mains[meal][day], milk);
  const snack = DAY_SNACKS[key][day].map((i) => toItem(SNACKS[i], milk));
  if (stage === "late") snack.push(toItem(EXTRA_LATE[day % EXTRA_LATE.length], milk));
  if (stage === "breastfeeding") snack.push(toItem(EXTRA_BREASTFEEDING[day % EXTRA_BREASTFEEDING.length], milk));
  return [
    { meal: "breakfast", items: [main("breakfast")] },
    { meal: "lunch", items: [main("lunch")] },
    { meal: "dinner", items: [main("dinner")] },
    { meal: "snack", items: snack },
  ];
}
