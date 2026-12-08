import type { FoodResult } from "./types";

/**
 * FatSecret Platform API: branded and restaurant foods.
 *
 * Set in Hostinger: FATSECRET_CLIENT_ID and FATSECRET_CLIENT_SECRET (from the
 * FatSecret developer console). Optional: FATSECRET_REGION (default GB) and
 * FATSECRET_SCOPE (default: every scope the key has). With no keys the search
 * is simply switched off.
 *
 * FatSecret's terms: show "Powered by fatsecret" wherever its foods appear,
 * and keep its data no longer than 24 hours unless the plan allows more. Only
 * food ids may be kept indefinitely. Tokens can only be requested from IP
 * addresses allowed in the FatSecret console.
 */
export function fatsecretEnabled() {
  return Boolean(process.env.FATSECRET_CLIENT_ID && process.env.FATSECRET_CLIENT_SECRET);
}

let token: { value: string; expires: number } | null = null;

export class FatSecretError extends Error {
  constructor(
    message: string,
    readonly kind: "auth" | "busy" | "down",
  ) {
    super(message);
  }
}

async function getToken(): Promise<string> {
  if (token && token.expires > Date.now()) return token.value;
  const id = process.env.FATSECRET_CLIENT_ID ?? "";
  const secret = process.env.FATSECRET_CLIENT_SECRET ?? "";
  const body = new URLSearchParams({ grant_type: "client_credentials" });
  if (process.env.FATSECRET_SCOPE) body.set("scope", process.env.FATSECRET_SCOPE);
  const res = await fetch("https://oauth.fatsecret.com/connect/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
    signal: AbortSignal.timeout(8_000),
  });
  const data = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: string };
  if (!res.ok || !data.access_token) {
    // invalid_client usually means wrong keys, or this server's IP is not allowed in the FatSecret console.
    throw new FatSecretError(`token HTTP ${res.status} ${data.error ?? ""}`, "auth");
  }
  // Renew a few minutes early. Tokens normally last a day.
  token = { value: data.access_token, expires: Date.now() + Math.max(60, (data.expires_in ?? 3600) - 300) * 1000 };
  return token.value;
}

type Str = string | number | undefined;
interface FsServing {
  serving_description?: string;
  metric_serving_amount?: Str;
  metric_serving_unit?: string;
  is_default?: Str;
  calories?: Str;
  protein?: Str;
  carbohydrate?: Str;
  fat?: Str;
}
interface FsFood {
  food_id?: Str;
  food_name?: string;
  brand_name?: string;
  food_type?: string;
  food_description?: string;
  servings?: { serving?: FsServing | FsServing[] };
}

const n = (v: Str) => {
  const x = typeof v === "string" ? Number(v) : v;
  return typeof x === "number" && Number.isFinite(x) && x >= 0 ? x : undefined;
};
const r1 = (v: number | undefined) => (v === undefined ? undefined : Math.round(v * 10) / 10);
const list = <T>(v: T | T[] | undefined): T[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

function nameOf(f: FsFood) {
  const title = (f.food_name ?? "").trim();
  const brand = (f.brand_name ?? "").trim();
  return (brand && !title.toLowerCase().includes(brand.toLowerCase()) ? `${brand} ${title}` : title).slice(0, 120);
}

/** Grams (or ml) in a serving, when FatSecret gives a metric amount. */
function metric(s: FsServing): { amount: number; unit: "g" | "ml" } | null {
  const amount = n(s.metric_serving_amount);
  const unit = (s.metric_serving_unit ?? "").toLowerCase();
  if (!amount || amount <= 0) return null;
  if (unit === "g" || unit === "ml") return { amount, unit };
  if (unit === "oz") return { amount: amount * 28.35, unit: "g" };
  return null;
}

/** A food with a full servings list (foods.search v4 and later). */
function fromServings(f: FsFood): FoodResult | null {
  const servings = list(f.servings?.serving).filter((s) => metric(s) && n(s.calories) !== undefined);
  if (!servings.length || !f.food_id) return null;
  const base = servings.find((s) => String(s.is_default) === "1") ?? servings[0];
  const m = metric(base)!;
  const per100 = (v: Str) => {
    const x = n(v);
    return x === undefined ? undefined : (x / m.amount) * 100;
  };
  const kcal = per100(base.calories);
  if (kcal === undefined || kcal > 900) return null;
  const measures = servings
    .filter((s) => metric(s)!.unit === m.unit)
    .slice(0, 4)
    .map((s) => ({ label: (s.serving_description ?? "1 serving").slice(0, 40), grams: Math.round(metric(s)!.amount) }));
  return {
    id: `fatsecret-${f.food_id}`,
    name: nameOf(f),
    kcalPer100g: Math.round(kcal),
    proteinPer100g: r1(per100(base.protein)),
    carbsPer100g: r1(per100(base.carbohydrate)),
    fatPer100g: r1(per100(base.fat)),
    measures,
    origin: "fatsecret",
    ref: String(f.food_id),
    ...(m.unit === "ml" ? { unit: "ml" as const } : {}),
  };
}

/** A food from the basic search, which gives one line such as "Per 100g - Calories: 52kcal | Fat: 0.17g | Carbs: 13.81g | Protein: 0.26g". */
function fromDescription(f: FsFood): FoodResult | null {
  const d = f.food_description ?? "";
  const per = /^Per 100\s*(g|ml)\b/i.exec(d);
  const kcal = n(/Calories:\s*([\d.]+)\s*kcal/i.exec(d)?.[1]);
  if (!per || kcal === undefined || kcal > 900 || !f.food_id) return null;
  const grab = (label: string) => r1(n(new RegExp(`${label}:\\s*([\\d.]+)\\s*g`, "i").exec(d)?.[1]));
  return {
    id: `fatsecret-${f.food_id}`,
    name: nameOf(f),
    kcalPer100g: Math.round(kcal),
    proteinPer100g: grab("Protein"),
    carbsPer100g: grab("Carbs"),
    fatPer100g: grab("Fat"),
    measures: [],
    origin: "fatsecret",
    ref: String(f.food_id),
    ...(per[1].toLowerCase() === "ml" ? { unit: "ml" as const } : {}),
  };
}

interface FsReply {
  error?: { code?: number; message?: string };
  foods_search?: { results?: { food?: FsFood | FsFood[] } };
  foods?: { food?: FsFood | FsFood[] };
}

async function call(url: URL, access: string): Promise<FsReply> {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${access}` }, signal: AbortSignal.timeout(8_000) });
  if (res.status === 429) throw new FatSecretError("HTTP 429", "busy");
  if (!res.ok) throw new FatSecretError(`HTTP ${res.status}`, "down");
  return (await res.json()) as FsReply;
}

/** For the owner's setup check: whether a token can be had, and which search the plan allows. */
export async function fatsecretCheck() {
  const out: { enabled: boolean; region: string; token: string; search: string; sample: string[] } = {
    enabled: fatsecretEnabled(),
    region: process.env.FATSECRET_REGION || "GB",
    token: "not tried",
    search: "not tried",
    sample: [],
  };
  if (!out.enabled) return out;
  token = null;
  try {
    const access = await getToken();
    out.token = "ok";
    const full = new URL("https://platform.fatsecret.com/rest/foods/search/v4");
    full.searchParams.set("search_expression", "baked beans");
    full.searchParams.set("format", "json");
    full.searchParams.set("max_results", "5");
    if (out.region !== "US") full.searchParams.set("region", out.region);
    const reply = await call(full, access);
    out.search = reply.error ? `full search not allowed (${reply.error.code}: ${reply.error.message}), basic US search will be used` : `full search ok, region ${out.region}`;
  } catch (err) {
    if (out.token !== "ok") out.token = `failed: ${(err as Error).message}`;
    else out.search = `failed: ${(err as Error).message}`;
    return out;
  }
  try {
    out.sample = (await searchFatSecret("baked beans")).slice(0, 5).map((f) => `${f.name}: ${f.kcalPer100g} kcal per 100 ${f.unit ?? "g"}`);
  } catch (err) {
    out.search += `; sample failed: ${(err as Error).message}`;
  }
  return out;
}

/**
 * Searches FatSecret. Tries the full search with servings and region first
 * (needs the premier scope), and falls back to the basic search when the
 * plan doesn't include it.
 */
export async function searchFatSecret(query: string): Promise<FoodResult[]> {
  const access = await getToken();
  const region = process.env.FATSECRET_REGION || "GB";

  const full = new URL("https://platform.fatsecret.com/rest/foods/search/v4");
  full.searchParams.set("search_expression", query);
  full.searchParams.set("format", "json");
  full.searchParams.set("max_results", "20");
  full.searchParams.set("flag_default_serving", "true");
  if (region !== "US") full.searchParams.set("region", region);
  const first = await call(full, access);
  if (!first.error) return list(first.foods_search?.results?.food).map(fromServings).filter((f): f is FoodResult => f !== null);

  // Error 13/14 and similar mean the key lacks the scope or the region; anything else is a real failure.
  console.warn("FatSecret full search unavailable, using basic search:", first.error.code, first.error.message);
  const basic = new URL("https://platform.fatsecret.com/rest/server.api");
  basic.searchParams.set("method", "foods.search");
  basic.searchParams.set("search_expression", query);
  basic.searchParams.set("format", "json");
  basic.searchParams.set("max_results", "20");
  const second = await call(basic, access);
  if (second.error) {
    const auth = second.error.code !== undefined && second.error.code >= 2 && second.error.code <= 21;
    throw new FatSecretError(`basic search error ${second.error.code} ${second.error.message ?? ""}`, auth ? "auth" : "down");
  }
  return list(second.foods?.food).map(fromDescription).filter((f): f is FoodResult => f !== null);
}
