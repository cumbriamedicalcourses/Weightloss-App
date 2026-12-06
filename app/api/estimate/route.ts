import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { verifyRequest } from "@/lib/verify-token";
import { canUse } from "@/lib/membership";
import { spendAllowance } from "@/lib/daily-allowance";
import { MEDIA_TYPES, runEstimate, type MediaType } from "@/lib/estimate";

// Photo and described estimates share one allowance per person per day:
// enough for every meal and snack, while capping what one account can cost.
const DAILY_LIMIT = Number(process.env.PHOTO_ESTIMATES_PER_DAY || 15);

export async function POST(req: Request) {
  const uid = await verifyRequest(req);
  if (!uid) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  if (!(await canUse(uid))) {
    return NextResponse.json({ error: "This needs an active membership or free trial." }, { status: 402 });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "Estimates aren't set up yet. Add the food by search or by hand for now." },
      { status: 503 },
    );
  }

  let body: { image?: string; mediaType?: string; note?: string; text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "The photo didn't upload properly. Try again." }, { status: 400 });
  }
  // A description in words takes the place of the photo.
  const described = typeof body.text === "string" ? body.text.trim().slice(0, 600) : "";
  const mediaType = MEDIA_TYPES.find((m) => m === body.mediaType) as MediaType | undefined;
  if (!body.image && described.length < 3) {
    return NextResponse.json({ error: "Describe what you had in a few words, then try again." }, { status: 400 });
  }
  // About 6 MB of base64; the browser shrinks photos well below this first.
  if (body.image && (!mediaType || body.image.length > 8_000_000)) {
    return NextResponse.json(
      { error: "That photo can't be used. Try a JPEG or PNG taken with your camera." },
      { status: 400 },
    );
  }
  const left = await spendAllowance("estimateUsage", uid, DAILY_LIMIT);
  if (left < 0) {
    return NextResponse.json(
      {
        error: `You've used today's ${DAILY_LIMIT} photo and described estimates. They reset tomorrow. You can still add food by search, barcode or by hand.`,
        left: 0,
      },
      { status: 429 },
    );
  }

  const client = new Anthropic();
  try {
    const outcome = await runEstimate(client, { image: body.image, mediaType, note: body.note, text: described });
    if (!outcome.ok) {
      return NextResponse.json(
        {
          error: body.image
            ? "We couldn't estimate that photo. Try another photo, or add the food by search or by hand."
            : "We couldn't work that out. Try describing it another way, or add the food by search or by hand.",
        },
        { status: 422 },
      );
    }
    return NextResponse.json({ ...outcome.result, left });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      return NextResponse.json(
        { error: "Photo estimates are busy right now. Try again in a minute." },
        { status: 503 },
      );
    }
    if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
      console.error("Anthropic API key was rejected:", err.message);
      return NextResponse.json(
        { error: "Photo estimates aren't available at the moment. Add the food by search or by hand for now." },
        { status: 503 },
      );
    }
    if (err instanceof Anthropic.BadRequestError) {
      console.error("Estimate request rejected:", err.message);
      return NextResponse.json(
        { error: "That photo couldn't be read. Try taking it again." },
        { status: 400 },
      );
    }
    console.error("Estimate failed:", err);
    return NextResponse.json(
      { error: "The estimate didn't come back. Check your connection and try again." },
      { status: 502 },
    );
  }
}
