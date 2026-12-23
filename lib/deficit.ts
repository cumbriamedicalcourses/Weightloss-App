import { maintenance } from "./calc";
import { addDays } from "./dates";
import type { Entry, Profile } from "./types";

/** Approximate energy in one kilogram of body fat. */
const KCAL_PER_KG_FAT = 7700;

/**
 * Walking at about 100 steps a minute is moderate activity of about 3 METs
 * (Tudor-Locke and others, 2018). Calories = METs x weight (kg) x hours, so
 * each step is worth 3 x weight / 6,000 kcal: about 40 kcal per 1,000 steps
 * at 80 kg, the same range step counters show. This is the full, standard
 * figure, including the energy the body uses at rest.
 */
const STEPS_PER_MINUTE = 100;
const WALKING_MET = 3;

/** Standard calories for a number of steps at a body weight. */
export function kcalForSteps(steps: number, weightKg: number) {
  return Math.round(((Math.max(0, steps) / STEPS_PER_MINUTE) * WALKING_MET * weightKg) / 60);
}

/** Rough steps taken during a logged activity, which the step count also includes. */
export function stepsInExercise(e: Pick<Entry, "name" | "minutes">) {
  const minutes = e.minutes ?? 0;
  if (/interval/i.test(e.name)) return minutes * 130;
  if (/run|jog/i.test(e.name)) return minutes * 160;
  if (/walk|hik/i.test(e.name)) return minutes * STEPS_PER_MINUTE;
  return 0;
}

/** The extra energy of exercise: the logged figure less what the body would have used at rest anyway. */
export function netExercise(e: Pick<Entry, "calories" | "minutes">, weightKg: number) {
  return Math.max(0, Math.round(e.calories - weightKg * ((e.minutes ?? 0) / 60)));
}

/** Step calories, leaving out steps taken during logged walks and runs, which count as exercise instead. */
export function stepCalories(steps: number, inExercise: number, weightKg: number) {
  const counted = Math.max(0, steps - inExercise);
  return { counted, kcal: Math.round(kcalForSteps(counted, weightKg) / 10) * 10 };
}

export interface DayBonus {
  /** The day's step count, 0 when none was entered. */
  steps: number;
  /** Standard calories for every step of the day, as a step counter shows. */
  allStepKcal: number;
  /** Steps outside logged walks and runs, the ones added for steps. */
  stepsCounted: number;
  stepKcal: number;
  /** The extra burn of logged exercise, above what the body uses at rest. */
  exerciseKcal: number;
  /** Everything added to the day's food target. */
  kcal: number;
}

/**
 * What a day's activity adds to its food target (Rahil's decision, 23 Dec
 * 2026): the base target allows for a day of mostly sitting, and steps and
 * logged exercise add the rest. Exercise counts only its burn above resting,
 * and steps taken during logged walks and runs are taken off the step count,
 * so each walk is counted once.
 */
export function dayBonus(profile: Pick<Profile, "steps">, entries: Entry[], date: string, weightKg: number): DayBonus {
  const exercise = entries.filter((e) => e.date === date && e.kind === "exercise");
  const exerciseKcal = Math.round(exercise.reduce((s, e) => s + netExercise(e, weightKg), 0) / 10) * 10;
  const steps = profile.steps?.[date] ?? 0;
  const st = stepCalories(steps, exercise.reduce((s, e) => s + stepsInExercise(e), 0), weightKg);
  return {
    steps,
    allStepKcal: Math.round(kcalForSteps(steps, weightKg) / 10) * 10,
    stepsCounted: st.counted,
    stepKcal: st.kcal,
    exerciseKcal,
    kcal: st.kcal + exerciseKcal,
  };
}

export interface DayDeficit {
  date: string;
  /** False when no food is logged, so the day cannot be counted. */
  logged: boolean;
  need: number;
  eaten: number;
  fromFood: number;
  fromExercise: number;
  fromSteps: number;
  stepsCounted: number;
  total: number;
}

export function dayDeficit(profile: Profile, entries: Entry[], date: string, weightKg: number): DayDeficit {
  const day = entries.filter((e) => e.date === date);
  const food = day.filter((e) => e.kind === "food");
  const need = Math.round(maintenance(profile, weightKg, Number(date.slice(0, 4))) / 10) * 10;
  const eaten = food.reduce((s, e) => s + e.calories, 0);
  const fromFood = need - eaten;
  const bonus = dayBonus(profile, day, date, weightKg);
  return {
    date,
    logged: food.length > 0,
    need,
    eaten,
    fromFood,
    fromExercise: bonus.exerciseKcal,
    fromSteps: bonus.stepKcal,
    stepsCounted: bonus.stepsCounted,
    total: fromFood + bonus.kcal,
  };
}

/** The seven days ending on `date`, counting only days with food logged. */
export function weekDeficit(profile: Profile, entries: Entry[], date: string, weightKg: number) {
  const days = Array.from({ length: 7 }, (_, i) => dayDeficit(profile, entries, addDays(date, i - 6), weightKg)).filter((d) => d.logged);
  const total = days.reduce((s, d) => s + d.total, 0);
  return { days: days.length, total, fatKg: total / KCAL_PER_KG_FAT };
}
