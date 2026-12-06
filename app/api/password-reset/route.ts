import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { admin } from "@/lib/admin";
import { resetEmail } from "@/lib/reset-email";

export const dynamic = "force-dynamic";

const SITE = "https://myweightlossjournal.com";
const HOUR = 60 * 60 * 1000;

/** Recent requests, so this can't be used to fill someone's inbox. */
const recent = new Map<string, number[]>();
function tooMany(key: string, limit: number) {
  const now = Date.now();
  const times = (recent.get(key) ?? []).filter((t) => now - t < HOUR);
  if (times.length >= limit) return true;
  times.push(now);
  recent.set(key, times);
  if (recent.size > 5000) recent.clear();
  return false;
}

/**
 * Sends the reset password email from our own mailbox, which lands in the
 * inbox far more often than Firebase's noreply address. Someone without an
 * account gets an email saying how to make one. The answer is the same
 * either way, so the page never reveals whether an address is registered.
 * Answers 503 when the mailbox is not set up, and the page then falls back
 * to Firebase's own email.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { email?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return NextResponse.json({ error: "invalid-email" }, { status: 400 });
  }

  const fb = admin();
  const user = process.env.SMTP_USER || process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  const pass = process.env.SMTP_PASSWORD;
  if (!fb || !user || !pass) return NextResponse.json({ error: "not-set-up" }, { status: 503 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (tooMany(`ip:${ip}`, 10) || tooMany(`email:${email}`, 3)) {
    return NextResponse.json({ error: "too-many" }, { status: 429 });
  }

  const account = await fb.auth.getUserByEmail(email).catch(() => null);
  if (account?.disabled) return NextResponse.json({ ok: true });

  let link: string | null = null;
  if (account) {
    try {
      link = await fb.auth.generatePasswordResetLink(email, { url: `${SITE}/login` });
    } catch (err) {
      console.error("Password reset link failed:", (err as Error).message);
      return NextResponse.json({ error: "link-failed" }, { status: 503 });
    }
  }
  const google = Boolean(account) && !account?.providerData.some((p) => p.providerId === "password");
  const message = resetEmail({ name: account?.displayName ?? "", link, google });

  try {
    const mailer = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.hostinger.com",
      port: Number(process.env.SMTP_PORT) || 465,
      secure: (Number(process.env.SMTP_PORT) || 465) === 465,
      auth: { user, pass },
    });
    await mailer.sendMail({ from: `"My Weight Loss Journal" <${user}>`, to: email, ...message });
  } catch (err) {
    console.error("Password reset email failed:", (err as Error).message);
    // Someone with an account can still get Firebase's own email.
    return NextResponse.json({ error: "send-failed" }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
