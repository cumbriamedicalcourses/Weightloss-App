import rows from "./data/cofid-foods.json";
import type { FoodResult } from "./types";

/**
 * Search over McCance and Widdowson's Composition of Foods (CoFID 2021), the
 * UK's official food tables: about 2,850 generic foods with British names.
 * The data is built from the published spreadsheet by scripts/build-cofid.py.
 * Values are per 100 g, except alcoholic drinks (group Q), which are per 100 ml.
 */
type Row = [code: string, name: string, kcal: number, protein: number | null, carbs: number | null, fat: number | null, group: string];

interface Indexed {
  row: Row;
  words: string[];
  /** The words before the first comma: the food itself, such as "Eggs" in "Eggs, chicken, whole, boiled". */
  head: string[];
}

/** Everyday words people type, mapped to the words the food tables use. */
const SYNONYMS: Record<string, string[]> = {
  jacket: ["baked"],
  spud: ["potato"],
  yoghurt: ["yogurt"],
  coke: ["cola"],
  fizzy: ["carbonated"],
  cuppa: ["tea"],
  prawn: ["prawn", "shrimp"],
  brekkie: ["breakfast"],
  sarnie: ["sandwich"],
  butty: ["sandwich"],
  mince: ["mince", "minced"],
  minced: ["mince", "minced"],
  marg: ["margarine"],
  veg: ["vegetable"],
  choc: ["chocolate"],
  brown: ["brown", "wholemeal"],
  wholewheat: ["wholemeal"],
  courgette: ["courgette", "zucchini"],
  aubergine: ["aubergine", "eggplant"],
};

const STOP = new Set(["a", "an", "and", "the", "of", "with", "in", "on", "some", "my", "for"]);

/** Lower case, letters and digits only, with simple plurals made singular. */
function stem(word: string) {
  if (word.length > 4 && /(oes|ches|shes|sses|xes)$/.test(word)) return word.slice(0, -2);
  if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

function words(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map(stem);
}

let index: Indexed[] | null = null;
function getIndex() {
  index ??= (rows as unknown as Row[]).map((row) => ({ row, words: words(row[1]), head: words(row[1].split(",")[0]) }));
  return index;
}

/** The ways one typed word may appear in a food name. */
function choices(word: string) {
  return [word, ...(SYNONYMS[word] ?? [])];
}

/** Turns a CoFID row into the shape every food search returns. */
function toFood(row: Row): FoodResult {
  const [code, name, kcal, protein, carbs, fat, group] = row;
  return {
    id: `cofid-${code}`,
    name,
    kcalPer100g: kcal,
    proteinPer100g: protein ?? undefined,
    carbsPer100g: carbs ?? undefined,
    fatPer100g: fat ?? undefined,
    measures: [],
    origin: "cofid",
    ref: code,
    ...(group.startsWith("Q") ? { unit: "ml" as const } : {}),
  };
}

/** Finds foods whose names contain every word typed, best match first. */
export function searchCofid(query: string, limit = 12): FoodResult[] {
  const typed = words(query).filter((w) => !STOP.has(w));
  const wanted = typed.map(choices);
  if (!wanted.length) return [];
  const asksRaw = typed.includes("raw");

  const scored: { score: number; row: Row }[] = [];
  for (const { row, words: name, head } of getIndex()) {
    let score = 100 - name.length * 2;
    let ok = true;
    for (const [i, options] of wanted.entries()) {
      // A word may be cut short while typing, so it matches the start of a word in the name.
      const at = name.findIndex((w) => options.some((o) => w.startsWith(o)));
      if (at < 0) {
        ok = false;
        break;
      }
      if (options.some((o) => name[at] === o)) score += 6;
      // The food itself comes first in a CoFID name ("Potatoes, old, baked"), so reward a match there.
      if (at === 0) score += i === 0 ? 30 : 15;
      else if (at < 3) score += 4;
    }
    if (!ok) continue;
    // "egg" should find "Eggs, chicken, whole, boiled" before "Egg fu yung".
    if (head.length === typed.length && head.every((w, i) => wanted[i]?.includes(w))) score += 20;
    // People mostly log cereals, eggs, meat and fish cooked, so raw ones drop below cooked ones unless asked for.
    if (!asksRaw && name.includes("raw") && /^[ACJM]/.test(row[6])) score -= 20;
    // Dried egg is a baking ingredient; whole eggs and "average" lines are what most people mean.
    if (row[6].startsWith("C") && name.includes("dried") && !typed.includes("dried")) score -= 15;
    if (name.includes("whole") || name.includes("average")) score += 3;
    // Some lines exist only for recipe calculations and rarely match what people eat.
    if (name.includes("weighed")) score -= 10;
    scored.push({ score, row });
  }
  scored.sort((a, b) => b.score - a.score || a.row[1].length - b.row[1].length);
  return scored.slice(0, limit).map((s) => toFood(s.row));
}

/** Looks up one food by its CoFID code, such as "13-532". */
export function cofidFood(code: string): FoodResult | null {
  const row = getIndex().find((x) => x.row[0] === code)?.row;
  return row ? toFood(row) : null;
}
