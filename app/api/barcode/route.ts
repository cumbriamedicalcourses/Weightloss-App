import { NextResponse } from "next/server";
import { verifyRequest } from "@/lib/verify-token";
import type { FoodResult } from "@/lib/types";
import { OFF_USER_AGENT, offToFood, type OffProduct } from "@/lib/off";

const cache = new Map<string, { expires: number; food: FoodResult | null }>();
const CACHE_MS = 24 * 60 * 60 * 1000;

/** Looks up a packaged food by its barcode in the Open Food Facts database. */
export async function GET(req: Request) {
  if (!(await verifyRequest(req))) {
    return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  }
  const code = (new URL(req.url).searchParams.get("code") ?? "").replace(/\D/g, "");
  if (code.length < 8 || code.length > 14) {
    return NextResponse.json({ error: "That does not look like a barcode number. It should be 8 to 14 digits." }, { status: 400 });
  }

  const missing = () =>
    NextResponse.json(
      { error: "That product isn't in the database yet. You can add it from a photo of its nutrition label.", missing: true },
      { status: 404 },
    );
  const hit = cache.get(code);
  if (hit && hit.expires > Date.now()) return hit.food ? NextResponse.json({ food: hit.food }) : missing();

  let food: FoodResult | null = null;
  try {
    const fields = "product_name,product_name_en,brands,serving_size,serving_quantity,product_quantity,nutriments";
    const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${fields}`, {
      headers: { "User-Agent": OFF_USER_AGENT },
      signal: AbortSignal.timeout(8_000),
    });
    if (res.status !== 404) {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { status?: number; product?: OffProduct };
      if (data.status === 1 && data.product) food = offToFood(code, data.product);
    }
  } catch (err) {
    console.error(`Barcode lookup failed for ${code}:`, (err as Error).message);
    return NextResponse.json(
      { error: "The barcode database isn't answering just now. Try again in a moment, or add the food another way." },
      { status: 502 },
    );
  }

  if (cache.size > 5000) cache.clear();
  cache.set(code, { expires: Date.now() + CACHE_MS, food });
  return food ? NextResponse.json({ food }) : missing();
}
