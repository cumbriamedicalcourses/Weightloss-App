import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LearnChrome from "@/app/learn/chrome";
import { launchOfferLive } from "@/lib/membership";
import { FACEBOOK_GROUP } from "@/lib/challenge";
import { gymBySlug } from "@/lib/gyms";
import { FRIEND_TRIAL_DAYS, GUARANTEE_DAYS, LAUNCH_OFFER_LINE, PLANS, TRIAL_DAYS } from "@/lib/membership-shared";
import { YOUTUBE_CHANNEL } from "@/lib/videos";
import ClaimGym from "./claim";

const WHAT: string[] = [
  "Your own daily calorie and protein targets, worked out for you",
  "Log food by search, barcode or photo, and your workouts and steps",
  "Your weight chart and body measurements, and a report to take to your GP",
  "Meal plans with shopping lists, and an exercise plan for your age",
  "Short videos and articles on the habits that help",
];

export async function generateMetadata({ params }: PageProps<"/gym/[slug]">): Promise<Metadata> {
  const gym = gymBySlug((await params).slug);
  if (!gym) return {};
  return {
    title: `${gym.name} members' offer`,
    description: `Members of ${gym.name} can try My Weight Loss Journal free for ${FRIEND_TRIAL_DAYS} days.`,
    robots: { index: false },
  };
}

/** A partner gym's page, which the QR code on its poster points to. */
export default async function GymPage({ params }: PageProps<"/gym/[slug]">) {
  const gym = gymBySlug((await params).slug);
  if (!gym || gym.active === false) notFound();
  const monthly = PLANS.find((p) => p.id === "monthly");
  const yearly = PLANS.find((p) => p.id === "yearly");
  return (
    <LearnChrome note="The app gives general information to help you keep a journal. It is not medical advice.">
      <p className="mt-6 text-sm font-semibold uppercase tracking-[0.14em] text-clay">
        For {gym.name}
        {gym.area ? `, ${gym.area}` : ""}
      </p>
      <h1 className="mt-2 font-display text-4xl text-ink">Track your food, weight and steps, free for a month</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
        {gym.name} has teamed up with My Weight Loss Journal. You get a {FRIEND_TRIAL_DAYS}-day free trial instead of the usual {TRIAL_DAYS}.
      </p>
      <ClaimGym slug={gym.slug} />
      <h2 className="mt-10 font-display text-2xl text-ink">What you get</h2>
      <ul className="mt-3 max-w-2xl list-disc space-y-1.5 pl-6 leading-relaxed text-ink marker:text-leaf">
        {WHAT.map((w) => (
          <li key={w}>{w}</li>
        ))}
      </ul>
      <h2 className="mt-10 font-display text-2xl text-ink">Free to watch and join</h2>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <a href={YOUTUBE_CHANNEL} target="_blank" rel="noopener noreferrer" className="btn-quiet">Our YouTube videos</a>
        <a href={FACEBOOK_GROUP} target="_blank" rel="noopener noreferrer" className="btn-quiet">90-day challenge Facebook group</a>
      </div>
      <h2 className="mt-10 font-display text-2xl text-ink">How it works</h2>
      <ul className="mt-3 max-w-2xl list-disc space-y-1.5 pl-6 leading-relaxed text-ink marker:text-leaf">
        <li>Create your account on this device, using the button above, so the offer is applied.</li>
        <li>Your card is needed to start the trial, but nothing is taken for {FRIEND_TRIAL_DAYS} days. We will remind you by email before then.</li>
        <li>
          After the trial, membership is {monthly?.price} {monthly?.per} or {yearly?.price} {yearly?.per}. Cancel any time before
          the trial ends and you pay nothing.
        </li>
        {launchOfferLive() ? <li>{LAUNCH_OFFER_LINE}</li> : null}
        <li>{GUARANTEE_DAYS}-day money-back guarantee on your first payment.</li>
        <li>For adults aged 18 and over. The free trial is offered once per person.</li>
        <li>Memberships are started on this website, not in the iPhone or Android app. Once you have an account, sign in to the phone app with the same email.</li>
        <li>{gym.name} receives a share of membership payments made through this page.</li>
      </ul>
    </LearnChrome>
  );
}
