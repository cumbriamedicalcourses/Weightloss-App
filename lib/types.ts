import type { FoodOrigin } from "./food-source";

export type Sex = "female" | "male";
export type WeightUnit = "kg" | "lb" | "st";
/** How much planned exercise the person has chosen. "none" leaves the whole calorie gap to food. */
export type ExerciseLevel = "none" | "starting" | "building" | "active";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active";
/** Pregnancy or breastfeeding, which turns weight-loss targets off or limits them. */
export type Maternity = "pregnant" | "breastfeeding";

export interface Profile {
  name: string;
  sex: Sex;
  birthYear: number;
  heightCm: number;
  startWeightKg: number;
  goalWeightKg: number;
  /**
   * The activity level picked before 23 Dec 2026. It no longer changes the
   * target and is kept only to tell those members about the change.
   */
  activity?: ActivityLevel;
  /** A physically active job (lifting, carrying, manual work), which raises the base target a little. */
  activeJob?: boolean;
  /** True once the person has seen or dismissed the note about the new way targets are worked out. */
  targetNoticeSeen?: boolean;
  /** Planned loss per week, in kg. */
  pacePerWeekKg: number;
  weightUnit: WeightUnit;
  /** Optional manual override of the calculated daily target. */
  customTarget?: number | null;
  /** The day the person wants to reach their goal by (YYYY-MM-DD), when they chose a date rather than a pace. */
  targetDate?: string | null;
  exerciseLevel?: ExerciseLevel;
  /** The day the current exercise level was chosen (YYYY-MM-DD), to suggest the next level after 4 weeks. */
  exerciseLevelSince?: string;
  /** Which exercise programme. Missing means gentler from age 50, standard before. */
  exerciseVersion?: "standard" | "gentler";
  /** True when the 3-day dumbbell workout replaces the programme's strength days. */
  dumbbells?: boolean;
  /** Which reminders the person wants. Missing means the defaults. */
  reminders?: { log: boolean; weigh: boolean; email?: boolean; lastEmail?: string };
  /** Foods the person has starred for quick logging. */
  favourites?: Favourite[];
  /** Meals and recipes the person has saved to log again in one tap. */
  savedMeals?: SavedMeal[];
  /** Packaged foods the person added from a photo of the label. */
  myFoods?: MyFood[];
  /** Glasses of water drunk, by day (YYYY-MM-DD). */
  water?: Record<string, number>;
  /** Body measurements in centimetres, by day (YYYY-MM-DD). */
  measurements?: Record<string, Measurement>;
  /** Steps walked, by day (YYYY-MM-DD), entered by hand. */
  steps?: Record<string, number>;
  /** The person's daily step goal. Missing means the default. */
  stepGoal?: number;
  /** Intermittent fasting, for people who choose to record it. */
  fasting?: Fasting;
  /** Weight-loss injections, for people who use them. */
  glp1?: Glp1;
  /** The 90-day habit challenge, for people who join it. */
  challenge?: Challenge;
  /** Set when the person is pregnant or breastfeeding. Null or missing means neither. */
  maternity?: Maternity | null;
  /** The baby's due date (YYYY-MM-DD), when pregnant and the person gave it. */
  dueDate?: string | null;
  /** The baby's date of birth (YYYY-MM-DD), when breastfeeding. */
  babyBorn?: string | null;
}

export type ChallengeFeeling = "good" | "okay" | "hard";

export interface Challenge {
  /** Day 1 of the challenge (YYYY-MM-DD). */
  start: string;
  /** The weekly pace chosen on joining, in kg. */
  paceKg: number;
  /** Weight on joining, in kg, to compare against. */
  startKg: number;
  /** Days the week's habit was ticked off. */
  done?: Record<string, true>;
  /** Check-ins at day 30, 60 and 90, by day number. */
  checkIns?: Record<string, { date: string; feeling: ChallengeFeeling }>;
}

export interface Fasting {
  /** The hours of fasting the person aims for in a day. Set when they start a record. */
  goalHours?: number;
  /** Hours fasted, by the day the fast ended (YYYY-MM-DD). */
  log?: Record<string, number>;
}

export interface Glp1 {
  /** Which medicine: semaglutide, tirzepatide, liraglutide or other. */
  medicine?: string;
  /** Injections by day (YYYY-MM-DD). */
  log?: Record<string, Injection>;
}

/** A logged injection. Only the day is recorded, as the key it is stored under. */
export interface Injection {
  taken: true;
}

/** Tape measurements in centimetres. Any of them can be left out. */
export interface Measurement {
  waist?: number;
  hips?: number;
  chest?: number;
  thigh?: number;
  arm?: number;
}

/** Protein, carbohydrate and fat in grams. Missing when not known. */
export interface Macros {
  protein?: number;
  carbs?: number;
  fat?: number;
}

export interface Favourite extends Macros {
  name: string;
  calories: number;
  portion?: string;
  /** Alcohol units, for alcoholic drinks. */
  units?: number;
  /** Where the calories came from. */
  origin?: FoodOrigin;
  /** The record in that source: a USDA food id or a barcode. */
  ref?: string;
}

export interface SavedMeal {
  id: string;
  name: string;
  /** How many servings the items make. 1 for an ordinary meal. */
  servings: number;
  items: Favourite[];
}

export type Meal = "breakfast" | "lunch" | "dinner" | "snack";

export interface Entry extends Macros {
  id: string;
  /** Local calendar day, YYYY-MM-DD. */
  date: string;
  kind: "food" | "exercise";
  name: string;
  calories: number;
  meal?: Meal;
  /** Free-text portion, e.g. "150 g" or "1 bowl". */
  portion?: string;
  minutes?: number;
  /** Alcohol units, for alcoholic drinks. */
  units?: number;
  source?: "search" | "photo" | "manual" | "recent" | "copy" | "plan" | "describe" | "saved" | "drink";
  /** Where the calories came from, kept even when the food is logged again. */
  origin?: FoodOrigin;
  /** The record in that source: a USDA food id or a barcode. */
  ref?: string;
  createdAt: number;
}

export type NewEntry = Omit<Entry, "id" | "createdAt">;

export interface WeightLog {
  /** YYYY-MM-DD, one weigh-in per day. */
  date: string;
  kg: number;
}

export interface FoodResult {
  id: string;
  name: string;
  kcalPer100g: number;
  proteinPer100g?: number;
  carbsPer100g?: number;
  fatPer100g?: number;
  measures: { label: string; grams: number }[];
  /** Where the figures come from. Missing means USDA, for results saved before sources were sent. */
  origin?: FoodOrigin;
  /** The record in that source: a USDA id, a CoFID code or a barcode. */
  ref?: string;
  /** "ml" when the figures are per 100 ml (alcoholic drinks in the UK food tables). */
  unit?: "ml";
}

/** A packaged food the person added themselves from a photo of its nutrition label. */
export interface MyFood extends FoodResult {
  /** The barcode, when the food was added after a scan found nothing. */
  barcode?: string;
  addedAt: number;
}

export interface EstimateItem extends Macros {
  name: string;
  portion: string;
  calories: number;
}

export interface EstimateResult {
  items: EstimateItem[];
  confidence: "low" | "medium" | "high";
  notes: string;
  /** Estimates the person has left today, when the server says. */
  left?: number;
}
