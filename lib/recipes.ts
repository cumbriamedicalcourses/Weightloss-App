import { METHODS } from "./data/recipe-methods";
import { MAINS as MATERNITY_MAINS } from "./data/maternity-plans";
import { DIETS, mainOptions, type Diet, type MainMeal, type PlanItem } from "./plans";

/**
 * The recipe library: every main dish from the journal's meal plans, with how
 * to make it. The amounts and figures are the plans' own (from the UK food
 * tables, CoFID 2021), so a recipe and its plan always agree. Members' own
 * recipes are kept separately, as saved meals.
 */

export type RecipeDiet = "vegan" | "vegetarian" | "meat";
export type RecipeCuisine = "indian" | "everyday";

export interface Recipe {
  id: string;
  name: string;
  meal: MainMeal;
  diet: RecipeDiet;
  cuisine: RecipeCuisine;
  minutes: number;
  steps: string[];
  /** The serving in the weight-loss meal plans. */
  standard?: PlanItem;
  /** The bigger serving in the pregnancy and breastfeeding plans. */
  larger?: PlanItem;
  /** False when the dish is not suitable in pregnancy as written. */
  pregnancyOk: boolean;
  /** Why not, when it is not suitable. */
  pregnancyWhy?: string;
  /** Food safety points for pregnancy that apply to this dish (NHS advice). */
  pregnancyTips: string[];
  /** Words to match in a search: the name and everything in the servings. */
  words: string;
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const MEALS: MainMeal[] = ["breakfast", "lunch", "dinner"];

const DIET_RANK: Record<RecipeDiet, number> = { vegan: 0, vegetarian: 1, meat: 2 };
const fromPlanDiet: Record<Diet, RecipeDiet> = { vegan: "vegan", vegetarian: "vegetarian", any: "meat" };

const MEAT = /chicken|turkey|lamb|beef|keema|(?<!meat-free )mince/i;
const FISH = /tuna|salmon|sardine|prawn|\bcod\b|fish(?! curry)|fish curry/i;

// Food safety points from NHS "Foods to avoid in pregnancy", matched on what goes into a dish.
const TIPS: { test: RegExp; tip: string }[] = [
  { test: /\btuna\b/i, tip: "Have no more than 4 cans of tuna a week." },
  { test: /salmon|sardine|mackerel|trout/i, tip: "Oily fish: have no more than 2 portions a week." },
  { test: /\beggs?\b(?! noodles)/i, tip: "Use British Lion eggs if you like the yolk runny. Cook other eggs until the white and yolk are solid." },
  { test: /^(?!.*(wrap|sandwich)).*(chicken|turkey|lamb|beef|keema|(?<!meat-free )mince)/i, tip: "Cook meat until it is steaming hot with no pink or blood left." },
  { test: /^(?=.*(wrap|sandwich)).*(chicken|turkey)/i, tip: "Use cooked chicken or turkey that has been kept in the fridge, and eat it before its use-by date." },
  { test: /cheese|cheddar|feta|halloumi|paneer|parmesan|(?<!soya )yoghurt|raita|lassi/i, tip: "Choose pasteurised cheese and yoghurt." },
  { test: /\bcod\b|white fish|fish curry/i, tip: "Cook fish until it flakes easily and is hot all the way through." },
];

interface Found {
  item: PlanItem;
  meal: MainMeal;
  diet: RecipeDiet;
  indian: boolean;
}

function collect() {
  const standard = new Map<string, Found>();
  for (const d of DIETS) {
    for (const meal of MEALS) {
      for (const item of mainOptions(d.id, meal)) {
        const diet = fromPlanDiet[d.id];
        const had = standard.get(item.name);
        if (!had || DIET_RANK[diet] < DIET_RANK[had.diet]) standard.set(item.name, { item, meal, diet, indian: false });
      }
    }
  }
  const larger = new Map<string, Found>();
  for (const [key, plan] of Object.entries(MATERNITY_MAINS)) {
    const diet: RecipeDiet = key.endsWith("vegetarian") ? "vegetarian" : "meat";
    for (const meal of MEALS) {
      for (const [name, portion, calories, protein, carbs, fat] of plan[meal]) {
        const had = larger.get(name);
        if (had && DIET_RANK[had.diet] <= DIET_RANK[diet]) continue;
        larger.set(name, { item: { name, portion, calories, protein, carbs, fat }, meal, diet, indian: key.startsWith("indian") });
      }
    }
  }
  return { standard, larger };
}

/** Dishes that are only in the non-vegetarian plans may still have no meat or fish in them. */
function dietOf(f: Found): RecipeDiet {
  if (f.diet !== "meat") return f.diet;
  return MEAT.test(`${f.item.name} ${f.item.portion}`) || FISH.test(`${f.item.name} ${f.item.portion}`) ? "meat" : "vegetarian";
}

function build(): Recipe[] {
  const { standard, larger } = collect();
  const used = new Set<string>();
  const list = METHODS.map((m): Recipe => {
    const s = standard.get(m.name);
    const names = [m.name, ...(m.also ?? [])];
    const l = names.map((n) => larger.get(n)).find(Boolean);
    for (const n of names) {
      if (!standard.has(n) && !larger.has(n)) throw new Error(`Recipe "${n}" is not in any meal plan`);
      used.add(n);
    }
    const first = s ?? l!;
    const everything = [s?.item, l?.item].filter(Boolean).map((i) => `${i!.name} ${i!.portion}`).join(" ");
    return {
      id: slug(m.name),
      name: m.name,
      meal: first.meal,
      // The standard serving decides: the bigger pregnancy serving can add milk or cheese.
      diet: dietOf(s ?? l!),
      cuisine: m.indian || l?.indian ? "indian" : "everyday",
      minutes: m.minutes,
      steps: m.steps,
      standard: s?.item,
      larger: l?.item,
      pregnancyOk: !m.notInPregnancy,
      pregnancyWhy: m.notInPregnancy,
      pregnancyTips: m.notInPregnancy ? [] : TIPS.filter((t) => t.test.test(everything)).map((t) => t.tip),
      words: `${m.name} ${everything}`.toLowerCase(),
    };
  });
  const missing = [...standard.keys(), ...larger.keys()].filter((n) => !used.has(n));
  if (missing.length) throw new Error(`Meal plan dishes with no recipe: ${missing.join(", ")}`);
  return list;
}

export const RECIPES: Recipe[] = build();

export const getRecipe = (id: string) => RECIPES.find((r) => r.id === id);

/** The recipe for a dish in a meal plan, by the dish's name there. */
export function recipeForDish(name: string): Recipe | undefined {
  return RECIPES.find((r) => r.standard?.name === name || r.larger?.name === name);
}

/** The serving to show first: the bigger one for members who are pregnant or breastfeeding. */
export function servingFor(r: Recipe, maternity: boolean): PlanItem {
  return (maternity ? r.larger ?? r.standard : r.standard ?? r.larger)!;
}

export const MEAL_FILTERS: { id: MainMeal | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
];

export const DIET_LABEL: Record<RecipeDiet, string> = { vegan: "Vegan", vegetarian: "Vegetarian", meat: "Meat or fish" };

export interface RecipeFilter {
  text: string;
  meal: MainMeal | "all";
  vegetarian: boolean;
  vegan: boolean;
  indian: boolean;
  highProtein: boolean;
  under400: boolean;
  quick: boolean;
  pregnancy: boolean;
}

export const HIGH_PROTEIN_G = 25;
export const QUICK_MINUTES = 15;

export function filterRecipes(f: RecipeFilter, maternity: boolean): Recipe[] {
  const words = f.text.toLowerCase().split(/\s+/).filter(Boolean);
  return RECIPES.filter((r) => {
    const s = servingFor(r, maternity);
    if (f.meal !== "all" && r.meal !== f.meal) return false;
    if (f.vegan && r.diet !== "vegan") return false;
    if (f.vegetarian && r.diet === "meat") return false;
    if (f.indian && r.cuisine !== "indian") return false;
    if (f.highProtein && s.protein < HIGH_PROTEIN_G) return false;
    if (f.under400 && s.calories >= 400) return false;
    if (f.quick && r.minutes > QUICK_MINUTES) return false;
    if (f.pregnancy && !r.pregnancyOk) return false;
    return words.every((w) => r.words.includes(w));
  });
}
