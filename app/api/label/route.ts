import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { verifyRequest } from "@/lib/verify-token";
import { canUse } from "@/lib/membership";
import { spendAllowance } from "@/lib/daily-allowance";
import { MEDIA_TYPES, type MediaType } from "@/lib/estimate";
import { readLabel } from "@/lib/label";

// Label photos share the photo and described estimate allowance (see /api/estimate).
const DAILY_LIMIT = Number(process.env.PHOTO_ESTIMATES_PER_DAY || 15);

/** Reads the nutrition panel from a photo of a product's label. The photo is not kept. */
export async function POST(req: Request) {
  const uid = await verifyRequest(req);
  if (!uid) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  if (!(await canUse(uid))) {
    return NextResponse.json({ error: "This needs an active membership or free trial." }, { status: 402 });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "Label reading isn't set up yet. Type the figures in with Manual for now." }, { status: 503 });
  }

  let body: { image?: string; mediaType?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "The photo didn't upload properly. Try again." }, { status: 400 });
  }
  const mediaType = MEDIA_TYPES.find((m) => m === body.mediaType) as MediaType | undefined;
  if (!body.image || !mediaType || body.image.length > 8_000_000) {
    return NextResponse.json({ error: "That photo can't be used. Try a JPEG or PNG taken with your camera." }, { status: 400 });
  }
  const left = await spendAllowance("estimateUsage", uid, DAILY_LIMIT);
  if (left < 0) {
    return NextResponse.json(
      {
        error: `You've used today's ${DAILY_LIMIT} photo and described estimates, which label photos share. They reset tomorrow. You can type the figures from the label with Manual.`,
        left: 0,
      },
      { status: 429 },
    );
  }

  try {
    const outcome = await readLabel(new Anthropic(), body.image, mediaType);
    if (!outcome.ok) {
      return NextResponse.json({ error: "We couldn't read that label. Try another photo, or type the figures in with Manual." }, { status: 422 });
    }
    return NextResponse.json({ ...outcome.reading, left });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      return NextResponse.json({ error: "Label reading is busy right now. Try again in a minute." }, { status: 503 });
    }
    if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
      console.error("Anthropic API key was rejected:", err.message);
      return NextResponse.json({ error: "Label reading isn't available at the moment. Type the figures in with Manual for now." }, { status: 503 });
    }
    if (err instanceof Anthropic.BadRequestError) {
      console.error("Label request rejected:", err.message);
      return NextResponse.json({ error: "That photo couldn't be read. Try taking it again." }, { status: 400 });
    }
    console.error("Label reading failed:", err);
    return NextResponse.json({ error: "The reading didn't come back. Check your connection and try again." }, { status: 502 });
  }
}
