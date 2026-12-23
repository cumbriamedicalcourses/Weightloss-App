import { CUISINES, MATERNITY_DIETS, MILKS, STAGES, type Cuisine, type MaternityDiet, type Milk, type Stage } from "./maternity";
import { BANDS, DIETS, type Band, type Diet, type MainMeal, type Swaps } from "./plans";

// The chosen plan and any meal swaps are remembered on this device only.
const PLAN_KEY = "wlj:plan";
const SWAPS_KEY = "wlj:swaps";

export interface PlanChoice {
  diet: Diet;
  band: Band;
}

/** The pregnancy and breastfeeding plans: which one, and the milk used. */
export interface MaternityChoice {
  cuisine: Cuisine;
  diet: MaternityDiet;
  stage: Stage;
  milk: Milk;
}
const MATERNITY_KEY = "wlj:plan-maternity";
/** Swapped dishes, keyed by `diet|day|meal`. */
export type SwapMap = Record<string, number>;

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") as T | null;
  } catch {
    return null; // Storage can be blocked; the defaults still work.
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Nothing useful to do if storage is unavailable.
  }
}

export function loadChoice(): Partial<PlanChoice> {
  const saved = read<Partial<PlanChoice>>(PLAN_KEY);
  return {
    diet: saved?.diet && DIETS.some((d) => d.id === saved.diet) ? saved.diet : undefined,
    band: saved?.band && BANDS.includes(saved.band) ? saved.band : undefined,
  };
}
export const saveChoice = (choice: PlanChoice) => write(PLAN_KEY, choice);

export function loadMaternityChoice(): Partial<MaternityChoice> {
  const saved = read<Partial<MaternityChoice>>(MATERNITY_KEY);
  const pick = <T extends string>(v: T | undefined, list: { id: T }[]) => (v && list.some((x) => x.id === v) ? v : undefined);
  const choice: Partial<MaternityChoice> = {
    cuisine: pick(saved?.cuisine, CUISINES),
    diet: pick(saved?.diet, MATERNITY_DIETS),
    stage: pick(saved?.stage, STAGES),
    milk: pick(saved?.milk, MILKS),
  };
  // Leave out what was not saved, so spreading this keeps the defaults.
  for (const k of Object.keys(choice) as (keyof MaternityChoice)[]) if (!choice[k]) delete choice[k];
  return choice;
}
/** Which kind of plan was last open, so the shopping list follows it. */
export const loadPlanKind = (): "weightloss" | "maternity" | null => {
  const k = read<string>("wlj:plan-kind");
  return k === "weightloss" || k === "maternity" ? k : null;
};
export const savePlanKind = (kind: "weightloss" | "maternity") => write("wlj:plan-kind", kind);
export const saveMaternityChoice = (choice: MaternityChoice) => write(MATERNITY_KEY, choice);
/** The swap-key prefix for a pregnancy or breastfeeding plan, kept apart from the weight-loss plans. */
export const maternityPlanId = (cuisine: Cuisine, diet: MaternityDiet) => `m-${cuisine}-${diet}`;

export function loadSwaps(): SwapMap {
  const saved = read<SwapMap>(SWAPS_KEY);
  return saved && typeof saved === "object" ? saved : {};
}
export const saveSwaps = (swaps: SwapMap) => write(SWAPS_KEY, swaps);

export const swapKey = (diet: string, day: number, meal: MainMeal) => `${diet}|${day}|${meal}`;

export function swapsFor(map: SwapMap, diet: string, day: number): Swaps {
  const out: Swaps = {};
  for (const meal of ["breakfast", "lunch", "dinner"] as const) {
    const v = map[swapKey(diet, day, meal)];
    if (Number.isInteger(v) && v >= 0 && v < 7) out[meal] = v;
  }
  return out;
}
