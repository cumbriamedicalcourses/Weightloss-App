import { NextResponse } from "next/server";
import { verifyRequest } from "@/lib/verify-token";
import { searchOff } from "@/lib/off";
import { FatSecretError, fatsecretEnabled, searchFatSecret } from "@/lib/fatsecret";
import type { FoodResult } from "@/lib/types";

// Brand results change slowly, and Open Food Facts asks apps not to search too often.
const offCache = new Map<string, { expires: number; foods: FoodResult[] }>();
const OFF_CACHE_MS = 24 * 60 * 60 * 1000;
// FatSecret's terms allow its data to be kept for at most 24 hours, so stay well inside that.
const fsCache = new Map<string, { expires: number; foods: FoodResult[] }>();
const FS_CACHE_MS = 12 * 60 * 60 * 1000;

type Part = { ok: true; foods: FoodResult[] } | { ok: false; busy: boolean };

async function openFoodFacts(q: string): Promise<Part> {
  const key = q.toLowerCase();
  const hit = offCache.get(key);
  if (hit && hit.expires > Date.now()) return { ok: true, foods: hit.foods };
  // Quotes and colons would be read as search commands, so only words are sent.
  const result = await searchOff(q.replace(/["():]/g, " "));
  if (!result.ok) {
    console.error(`Open Food Facts brand search failed for "${q}":`, result.detail);
    return { ok: false, busy: result.busy };
  }
  if (offCache.size > 3000) offCache.clear();
  offCache.set(key, { expires: Date.now() + OFF_CACHE_MS, foods: result.foods });
  return { ok: true, foods: result.foods };
}

async function fatSecret(q: string): Promise<Part | null> {
  if (!fatsecretEnabled()) return null;
  const key = q.toLowerCase();
  const hit = fsCache.get(key);
  if (hit && hit.expires > Date.now()) return { ok: true, foods: hit.foods };
  try {
    const foods = await searchFatSecret(q);
    if (fsCache.size > 3000) fsCache.clear();
    fsCache.set(key, { expires: Date.now() + FS_CACHE_MS, foods });
    return { ok: true, foods };
  } catch (err) {
    const kind = err instanceof FatSecretError ? err.kind : "down";
    console.error(`FatSecret search failed for "${q}" (${kind}):`, (err as Error).message);
    return { ok: false, busy: kind === "busy" };
  }
}

/**
 * Searches shop brands and restaurant foods: UK products in Open Food Facts,
 * and FatSecret when its keys are set. Runs only when the person taps
 * "Search brands and restaurants".
 */
export async function GET(req: Request) {
  if (!(await verifyRequest(req))) {
    return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  }
  const q = new URL(req.url).searchParams.get("q")?.trim().replace(/\s+/g, " ").slice(0, 80) ?? "";
  if (q.length < 3) return NextResponse.json({ error: "Type at least three letters of the product or brand." }, { status: 400 });

  const [off, fs] = await Promise.all([openFoodFacts(q), fatSecret(q)]);
  if (!off.ok && (!fs || !fs.ok)) {
    const busy = off.busy || Boolean(fs && !fs.ok && fs.busy);
    return NextResponse.json(
      {
        error: busy
          ? "Brand search is busy just now. Try again in a minute, or scan the barcode instead."
          : "Brand search isn't answering just now. Try again in a moment, or scan the barcode instead.",
      },
      { status: busy ? 503 : 502 },
    );
  }
  return NextResponse.json({
    foods: off.ok ? off.foods : [],
    // Null when FatSecret is not set up, so the app doesn't show its section at all.
    fatsecret: fs ? (fs.ok ? fs.foods : []) : null,
  });
}
