import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { verifyRequest } from "@/lib/verify-token";
import { isOwner } from "@/lib/membership";
import { ESTIMATE_MODEL, MEDIA_TYPES, runEstimate, type MediaType } from "@/lib/estimate";

/** The models the owner's test compares, the app's own first. */
const MODELS = [ESTIMATE_MODEL, "claude-sonnet-5-5"];

/**
 * Owner-only: runs one photo or description through each model in MODELS
 * and returns every answer with its time and cost, so the owner can judge
 * whether a cheaper model is good enough. Members never reach it, and it
 * does not count against anyone's daily allowance.
 */
export async function POST(req: Request) {
  const uid = await verifyRequest(req);
  if (!uid) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  if (!(await isOwner(uid))) {
    return NextResponse.json(
      { error: "This page is for the site owner. Add your sign-in email to OWNER_EMAILS in Hostinger." },
      { status: 403 },
    );
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY isn't set on the server." }, { status: 503 });
  }

  let body: { image?: string; mediaType?: string; note?: string; text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "The photo didn't upload properly. Try again." }, { status: 400 });
  }
  const text = typeof body.text === "string" ? body.text.trim().slice(0, 600) : "";
  const mediaType = MEDIA_TYPES.find((m) => m === body.mediaType) as MediaType | undefined;
  if (!body.image && text.length < 3) {
    return NextResponse.json({ error: "Choose a photo or describe a meal first." }, { status: 400 });
  }
  if (body.image && (!mediaType || body.image.length > 8_000_000)) {
    return NextResponse.json({ error: "That photo can't be used. Try a JPEG or PNG." }, { status: 400 });
  }

  const client = new Anthropic();
  const runs = await Promise.all(
    MODELS.map(async (model) => {
      try {
        return await runEstimate(client, { image: body.image, mediaType, note: body.note, text }, model);
      } catch (err) {
        console.error(`Model test failed on ${model}:`, (err as Error).message);
        return { ok: false as const, error: (err as Error).message || "The request failed.", model, ms: 0 };
      }
    }),
  );
  return NextResponse.json({ runs });
}
