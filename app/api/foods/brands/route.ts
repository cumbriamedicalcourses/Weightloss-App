import { NextResponse } from "next/server";
import { verifyRequest } from "@/lib/verify-token";
import { searchOff } from "@/lib/off";
import type { FoodResult } from "@/lib/types";

// Brand results change slowly, and Open Food Facts asks apps not to search too often.
const cache = new Map<string, { expires: number; foods: FoodResult[] }>();
const CACHE_MS = 24 * 60 * 60 * 1000;

/** Searches UK branded products in Open Food Facts. Runs only when the person taps "Search shop brands". */
export async function GET(req: Request) {
  if (!(await verifyRequest(req))) {
    return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  }
  const q = new URL(req.url).searchParams.get("q")?.trim().replace(/\s+/g, " ").slice(0, 80) ?? "";
  if (q.length < 3) return NextResponse.json({ error: "Type at least three letters of the product or brand." }, { status: 400 });

  const key = q.toLowerCase();
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return NextResponse.json({ foods: hit.foods });

  // Quotes and colons would be read as search commands, so only words are sent.
  const result = await searchOff(q.replace(/["():]/g, " "));
  if (!result.ok) {
    console.error(`Brand search failed for "${q}":`, result.detail);
    return NextResponse.json(
      {
        error: result.busy
          ? "Brand search is busy just now. Try again in a minute, or scan the barcode instead."
          : "Brand search isn't answering just now. Try again in a moment, or scan the barcode instead.",
      },
      { status: result.busy ? 503 : 502 },
    );
  }
  if (cache.size > 3000) cache.clear();
  cache.set(key, { expires: Date.now() + CACHE_MS, foods: result.foods });
  return NextResponse.json({ foods: result.foods });
}
