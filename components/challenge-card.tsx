"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { CHALLENGE_DAYS, challengeEnd, challengeStatus, dayOf, isComplete, themeFor } from "@/lib/challenge";
import { addDays, dayKey, parseDay } from "@/lib/dates";
import { useJournal } from "@/lib/journal";
import { store } from "@/lib/store";

const longDay = (d: string) => parseDay(d).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

/** The 90-day habit challenge on the Today page: an invitation, or today's day, theme and habit. */
export function ChallengeToday({ date }: { date: string }) {
  const { user, profile } = useJournal();
  if (!profile) return null;
  const c = profile.challenge;
  const today = dayKey();

  if (!c) {
    return (
      <Link href="/journal/challenge" className="card mt-3 flex items-center justify-between gap-3 p-4 transition hover:border-leaf">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-clay-soft text-clay">
          <Icon name="flame" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink">Join the 90-day habit challenge</span>
          <span className="block text-sm text-muted">One new habit a week for 13 weeks</span>
        </span>
        <span aria-hidden className="text-xl text-leaf">›</span>
      </Link>
    );
  }

  const status = challengeStatus(c, today);

  if (isComplete(c, today)) {
    // Celebrate for a month after the end, then step aside.
    if (today > addDays(challengeEnd(c), 30)) return null;
    return (
      <Link href="/journal/challenge" className="mt-3 flex items-center gap-3 rounded-2xl bg-clay px-5 py-4 text-white">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/20">
          <Icon name="check" strokeWidth={2.6} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">90-day habit challenge complete</span>
          <span className="block text-sm text-white/90">See and share your summary</span>
        </span>
        <span aria-hidden className="text-xl">›</span>
      </Link>
    );
  }

  if (status.phase === "upcoming") {
    return (
      <Link href="/journal/challenge" className="card mt-3 block p-4 transition hover:border-leaf">
        <p className="text-sm font-semibold uppercase tracking-wide text-clay">90-day habit challenge</p>
        <p className="mt-1 font-semibold text-ink">
          Starts {longDay(c.start)} · in {status.daysUntilStart} {status.daysUntilStart === 1 ? "day" : "days"}
        </p>
        <p className="mt-0.5 text-sm text-muted">Week 1: {themeFor(1).title}. Keep your journal going until then.</p>
      </Link>
    );
  }

  // The page can show an earlier day; tick off the habit for the day on screen.
  const shownDay = dayOf(c, date);
  const inside = shownDay >= 1 && shownDay <= CHALLENGE_DAYS && date <= today;
  const theme = themeFor(inside ? shownDay : status.day);
  const done = Boolean(c.done?.[date]);
  const pct = Math.round((status.day / CHALLENGE_DAYS) * 100);

  return (
    <section className="card mt-3 p-4" aria-label="90-day habit challenge">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold uppercase tracking-wide text-clay">90-day habit challenge</p>
        <Link href="/journal/challenge" className="text-sm font-semibold text-leaf hover:underline">
          Day {status.day} of {CHALLENGE_DAYS}
        </Link>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-clay-soft"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="How far through the challenge you are"
      >
        <div className="h-full rounded-full bg-clay" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-3 font-semibold text-ink">
        Week {theme.week}: {theme.title}
      </p>
      <p className="mt-0.5 text-sm text-muted">{theme.tip}</p>

      {inside ? (
        <button
          type="button"
          aria-pressed={done}
          className={`mt-3 flex min-h-12 w-full items-center gap-3 rounded-xl border px-3 text-left transition ${
            done ? "border-leaf bg-leaf-soft" : "border-line hover:border-leaf"
          }`}
          onClick={() => void store.setChallengeDone(user.uid, date, !done)}
        >
          <span
            className={`flex size-6 shrink-0 items-center justify-center rounded-md border-2 ${
              done ? "border-leaf bg-leaf text-white" : "border-line"
            }`}
          >
            {done ? <Icon name="check" className="size-4" strokeWidth={3} /> : null}
          </span>
          <span className="text-sm text-ink">{theme.habit}</span>
        </button>
      ) : null}

      {status.dueCheckIn ? (
        <Link href="/journal/challenge#check-in" className="btn mt-3 w-full">
          Your day {status.dueCheckIn} check-in is ready
        </Link>
      ) : null}
    </section>
  );
}
