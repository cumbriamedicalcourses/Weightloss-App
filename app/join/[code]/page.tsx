import type { Metadata } from "next";
import Link from "next/link";
import LearnChrome from "@/app/learn/chrome";
import { launchOfferLive } from "@/lib/membership";
import { FRIEND_TRIAL_DAYS, GUARANTEE_DAYS, LAUNCH_OFFER_LINE, PLANS, TRIAL_DAYS } from "@/lib/membership-shared";
import { referrerOf } from "@/lib/referrals";
import ClaimInvite from "./claim";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "You've been invited",
  description: `A friend has invited you to try My Weight Loss Journal free for ${FRIEND_TRIAL_DAYS} days.`,
  robots: { index: false },
};

const WHAT: string[] = [
  "Your own daily calorie and protein targets, worked out for you",
  "Food search, barcode scanning and photo estimates",
  "Your weight chart, measurements and a report to take to your GP",
  "Meal plans with shopping lists, and an exercise plan for your age",
  "Short videos and articles on the habits that help",
];

/** Landing page for a member's invite link, myweightlossjournal.com/join/CODE. */
export default async function JoinPage({ params }: PageProps<"/join/[code]">) {
  const { code } = await params;
  const valid = Boolean(await referrerOf(code).catch(() => null));
  const monthly = PLANS.find((p) => p.id === "monthly");
  const yearly = PLANS.find((p) => p.id === "yearly");

  if (!valid) {
    return (
      <LearnChrome note="The app gives general information to help you keep a journal. It is not medical advice.">
        <h1 className="mt-6 font-display text-4xl text-ink">This invite link doesn&apos;t work</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Please check the link with the friend who sent it. You can still try the journal free for {TRIAL_DAYS} days.
        </p>
        <div className="mt-6">
          <Link href="/login?new=1" className="btn">Start my free trial</Link>
        </div>
      </LearnChrome>
    );
  }

  return (
    <LearnChrome note="The app gives general information to help you keep a journal. It is not medical advice.">
      <p className="mt-6 text-sm font-semibold uppercase tracking-[0.14em] text-clay">A friend&apos;s invite</p>
      <h1 className="mt-2 font-display text-4xl text-ink">Try My Weight Loss Journal free for a month</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
        A friend who uses the journal has invited you. Your free trial is {FRIEND_TRIAL_DAYS} days instead of the usual {TRIAL_DAYS}.
      </p>
      <ClaimInvite code={code} />
      <h2 className="mt-10 font-display text-2xl text-ink">What you get</h2>
      <ul className="mt-3 max-w-2xl list-disc space-y-1.5 pl-6 leading-relaxed text-ink marker:text-leaf">
        {WHAT.map((w) => (
          <li key={w}>{w}</li>
        ))}
      </ul>
      <h2 className="mt-10 font-display text-2xl text-ink">How it works</h2>
      <ul className="mt-3 max-w-2xl list-disc space-y-1.5 pl-6 leading-relaxed text-ink marker:text-leaf">
        <li>Create your account on this device, using the button above, so the invite is applied.</li>
        <li>Your card is needed to start the trial, but nothing is taken for {FRIEND_TRIAL_DAYS} days. We will remind you by email before then.</li>
        <li>
          After the trial, membership is {monthly?.price} {monthly?.per} or {yearly?.price} {yearly?.per}. Cancel any time before
          the trial ends and you pay nothing.
        </li>
        {launchOfferLive() ? <li>{LAUNCH_OFFER_LINE}</li> : null}
        <li>{GUARANTEE_DAYS}-day money-back guarantee on your first payment.</li>
        <li>The free trial is offered once per person. If you have already had one, the invite cannot be added.</li>
        <li>Memberships are started on this website, not in the iPhone or Android app. Once you have an account, sign in to the phone app with the same email.</li>
      </ul>
    </LearnChrome>
  );
}
