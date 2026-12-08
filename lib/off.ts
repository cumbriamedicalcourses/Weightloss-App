import type { FoodResult } from "./types";

/**
 * Open Food Facts: a free, open database of packaged foods built from their
 * labels (Open Database Licence). Used for barcodes and for UK brand search.
 *
 * Its rules: a User-Agent that names the app, no search as you type, and at
 * most 10 searches and 15 product reads a minute from one server. Brand
 * search therefore runs only when the person asks for it, is cached, and is
 * held under a limit shared by everyone on this server.
 */
export const OFF_USER_AGENT = `MyWeightLossJournal/1.0 (${process.env.OFF_CONTACT || "https://myweightlossjournal.com"})`;

export interface OffProduct {
  code?: string;
  product_name?: string;
  product_name_en?: string;
  brands?: string | string[];
  serving_size?: string;
  serving_quantity?: number | string;
  product_quantity?: number | string;
  nutriments?: Record<string, number | string | undefined>;
}

const num = (v: unknown) => {
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) && n >= 0 ? n : undefined;
};
const round1 = (v: number | undefined) => (v === undefined ? undefined : Math.round(v * 10) / 10);

/** Turns an Open Food Facts product into the same shape every food search returns. */
export function offToFood(code: string, p: OffProduct): FoodResult | null {
  const n = p.nutriments ?? {};
  const kj = num(n["energy-kj_100g"]) ?? num(n["energy_100g"]);
  const kcal = num(n["energy-kcal_100g"]) ?? (kj === undefined ? undefined : kj / 4.184);
  const title = (p.product_name || p.product_name_en || "").trim();
  // Over 900 kcal per 100 g is impossible (pure fat is 900), so it is a typing error in the database.
  if (kcal === undefined || kcal > 900 || !title) return null;
  const brandList = Array.isArray(p.brands) ? p.brands : (p.brands ?? "").split(",");
  const brand = brandList[0]?.trim();
  const name = brand && !title.toLowerCase().includes(brand.toLowerCase()) ? `${brand} ${title}` : title;

  const measures: FoodResult["measures"] = [];
  const serving = num(p.serving_quantity);
  if (serving && serving > 0 && serving <= 2000) measures.push({ label: `1 serving${p.serving_size ? ` (${p.serving_size.slice(0, 30)})` : ""}`, grams: serving });
  const pack = num(p.product_quantity);
  if (pack && pack > 0 && pack <= 2000 && pack !== serving) measures.push({ label: "Whole pack", grams: pack });

  return {
    id: `barcode-${code}`,
    name: name.slice(0, 120),
    kcalPer100g: Math.round(kcal),
    proteinPer100g: round1(num(n["proteins_100g"])),
    carbsPer100g: round1(num(n["carbohydrates_100g"])),
    fatPer100g: round1(num(n["fat_100g"])),
    measures,
    origin: "label",
    ref: code,
  };
}

const FIELDS = "code,product_name,product_name_en,brands,serving_size,serving_quantity,product_quantity,nutriments";

/** Keeps brand searches under Open Food Facts' limit for this whole server. */
const recent: number[] = [];
const PER_MINUTE = 8;
function takeSlot() {
  const now = Date.now();
  while (recent.length && now - recent[0] > 60_000) recent.shift();
  if (recent.length >= PER_MINUTE) return false;
  recent.push(now);
  return true;
}

export type OffSearch = { ok: true; foods: FoodResult[] } | { ok: false; busy: boolean; detail: string };

function toFoods(products: OffProduct[]) {
  const foods: FoodResult[] = [];
  const seen = new Set<string>();
  for (const p of products) {
    const code = String(p.code ?? "").replace(/\D/g, "");
    if (code.length < 8 || seen.has(code)) continue;
    const food = offToFood(code, p);
    if (!food) continue;
    seen.add(code);
    foods.push(food);
  }
  return foods;
}

/** Searches products sold in the UK by name or brand. */
export async function searchOff(query: string): Promise<OffSearch> {
  if (!takeSlot()) return { ok: false, busy: true, detail: "local limit" };
  const headers = { "User-Agent": OFF_USER_AGENT };

  // Search-a-licious, Open Food Facts' dedicated search service.
  let detail = "";
  try {
    const url = new URL("https://search.openfoodfacts.org/search");
    url.searchParams.set("q", `${query} countries_tags:"en:united-kingdom"`);
    url.searchParams.set("langs", "en");
    url.searchParams.set("page_size", "20");
    url.searchParams.set("fields", FIELDS);
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(7_000) });
    if (res.ok) {
      const data = (await res.json()) as { hits?: OffProduct[] };
      if (Array.isArray(data.hits)) return { ok: true, foods: toFoods(data.hits) };
      detail = "search-a-licious: no hits array";
    } else {
      detail = `search-a-licious HTTP ${res.status}`;
    }
  } catch (err) {
    detail = `search-a-licious ${(err as Error).message}`;
  }

  // The older full-text search, limited to the UK site, if the new service is down.
  try {
    const url = new URL("https://uk.openfoodfacts.org/cgi/search.pl");
    url.searchParams.set("search_terms", query);
    url.searchParams.set("search_simple", "1");
    url.searchParams.set("action", "process");
    url.searchParams.set("json", "1");
    url.searchParams.set("page_size", "20");
    url.searchParams.set("fields", FIELDS);
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(8_000) });
    if (!res.ok) return { ok: false, busy: res.status === 429 || res.status === 503, detail: `${detail}; legacy HTTP ${res.status}` };
    const data = (await res.json()) as { products?: OffProduct[] };
    return { ok: true, foods: toFoods(data.products ?? []) };
  } catch (err) {
    return { ok: false, busy: false, detail: `${detail}; legacy ${(err as Error).message}` };
  }
}
