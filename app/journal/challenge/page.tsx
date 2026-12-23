"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChallengeShare } from "@/components/challenge-share";
import { Icon } from "@/components/icons";
import { dailyTarget, formatWeight } from "@/lib/calc";
import {
  CHALLENGE_DAYS,
  CHALLENGE_PACES,
  CHECK_IN_DAYS,
  DEFAULT_CHALLENGE_PACE,
  FACEBOOK_GROUP,
  FEELINGS,
  GROUP_STARTS,
  THEMES,
  challengeDate,
  challengeEnd,
  challengeStatus,
  challengeSummary,
  isComplete,
  type ChallengeSummary,
} from "@/lib/challenge";
import { addDays, dayKey, parseDay } from "@/lib/dates";
import { useJournal } from "@/lib/journal";
import { store } from "@/lib/store";
import { weekStart } from "@/lib/target";
import { BREASTFEEDING_MAX_PACE, isBreastfeeding, isPregnant } from "@/lib/maternity";
import type { Entry, Profile, WeightUnit } from "@/lib/types";

const longDate = (d: string) => parseDay(d).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

function JoinForm({ profile, currentKg, onCancel, onDone }: { profile: Profile; currentKg: number; onCancel?: () => void; onDone?: () => void }) {
  const { user } = useJournal();
  const today = dayKey();
  const nextMonday = addDays(weekStart(today), 7);
  const group = GROUP_STARTS.find((d) => d > today) ?? null;
  const starts = [
    { date: today, label: "Today" },
    ...(nextMonday !== group ? [{ date: nextMonday, label: "Next Monday" }] : []),
    ...(group ? [{ date: group, label: "With the Facebook group" }] : []),
  ];
  const pregnant = isPregnant(profile);
  // No weight-loss pace in pregnancy, so the plan stays as it is, as when the goal is reached.
  const reached = currentKg <= profile.goalWeightKg || pregnant;
  const paces = isBreastfeeding(profile) ? CHALLENGE_PACES.filter((p) => p.kg <= BREASTFEEDING_MAX_PACE) : CHALLENGE_PACES;
  const [pace, setPace] = useState(
    paces.some((p) => p.kg === profile.pacePerWeekKg) && !profile.targetDate
      ? profile.pacePerWeekKg
      : Math.min(DEFAULT_CHALLENGE_PACE, paces[paces.length - 1].kg),
  );
  const [start, setStart] = useState(today);
  const [busy, setBusy] = useState(false);
  const newTarget = dailyTarget({ ...profile, pacePerWeekKg: pace, targetDate: null }, currentKg, new Date().getFullYear());

  async function join() {
    setBusy(true);
    await store.setChallenge(user.uid, { start, paceKg: reached ? profile.pacePerWeekKg : pace, startKg: currentKg }, reached ? undefined : pace);
    setBusy(false);
    onDone?.();
  }

  return (
    <>
      <section className="card mt-4 p-5">
        <h2 className="font-semibold text-ink">How it works</h2>
        <ul className="mt-2 space-y-2 text-sm text-ink">
          <li className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-leaf" strokeWidth={2.6} />One new habit theme each week, for 13 weeks.</li>
          <li className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-leaf" strokeWidth={2.6} />Tick off the habit each day on your Today page, and keep your journal as usual.</li>
          <li className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-leaf" strokeWidth={2.6} />Check in on day 30, 60 and 90 to see how far you have come.</li>
          <li className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-leaf" strokeWidth={2.6} />Finish with a badge and a summary you can share.</li>
          <li className="flex gap-2">
            <Icon name="check" className="mt-0.5 size-4 shrink-0 text-leaf" strokeWidth={2.6} />
            <span>
              For company along the way, join our free{" "}
              <a href={FACEBOOK_GROUP} target="_blank" rel="noopener noreferrer" className="font-semibold text-leaf hover:underline">
                Facebook group
              </a>
              .
            </span>
          </li>
        </ul>
        <p className="mt-3 text-sm text-muted">
          This is a habit challenge. It does not promise a set amount of weight loss, and everyone&apos;s results are different.
        </p>
      </section>

      {reached ? (
        <p className="card mt-3 p-4 text-sm text-ink">
          {pregnant
            ? "There is no weight-loss pace while you are pregnant, so your healthy eating plan stays as it is. Use the 90 days to build habits that help you and your baby."
            : "You have reached your goal weight, so your plan stays as it is. Use the 90 days to build the habits that help you keep it."}
        </p>
      ) : (
        <fieldset className="mt-5">
          <legend className="label">Your pace for the 90 days</legend>
          <div className="space-y-2">
            {paces.map((p) => (
              <label key={p.kg} className={`card flex cursor-pointer items-center gap-3 px-4 py-3 ${pace === p.kg ? "border-leaf ring-2 ring-leaf/25" : ""}`}>
                <input type="radio" name="pace" className="size-4 accent-leaf" checked={pace === p.kg} onChange={() => setPace(p.kg)} />
                <span>
                  <span className="font-semibold text-ink">{p.label}</span>
                  <span className="text-muted">, {p.detail}</span>
                  {p.kg === DEFAULT_CHALLENGE_PACE ? <span className="text-muted"> (suggested)</span> : null}
                </span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted" aria-live="polite">
            {profile.customTarget
              ? `You set your own calorie target of ${Math.round(profile.customTarget).toLocaleString()} kcal, so that stays the same.`
              : `Your daily calorie target will be ${newTarget.toLocaleString()} kcal. The same safety limits apply as in your profile.`}
            {profile.targetDate ? " This replaces the date you chose for your goal." : ""}
          </p>
        </fieldset>
      )}

      <fieldset className="mt-5">
        <legend className="label">When do you want to start?</legend>
        <div className="space-y-2">
          {starts.map((s) => (
            <label key={s.date} className={`card flex cursor-pointer items-center gap-3 px-4 py-3 ${start === s.date ? "border-leaf ring-2 ring-leaf/25" : ""}`}>
              <input type="radio" name="start" className="size-4 accent-leaf" checked={start === s.date} onChange={() => setStart(s.date)} />
              <span>
                <span className="font-semibold text-ink">{s.label}</span>
                <span className="text-muted">, {longDate(s.date)}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <button type="button" className="btn mt-6 w-full" disabled={busy} onClick={() => void join()}>
        Join the challenge
      </button>
      {onCancel ? (
        <button type="button" className="mt-2 min-h-11 w-full text-sm font-semibold text-muted hover:text-ink" onClick={onCancel}>
          Cancel
        </button>
      ) : null}
    </>
  );
}

function Stats({ s, unit }: { s: ChallengeSummary; unit: WeightUnit }) {
  const rows: [string, string][] = [
    ["Days journal kept", `${s.daysLogged} of ${s.daysSoFar}`],
    ["Habit days ticked off", `${s.habitDays} of ${s.daysSoFar}`],
    ["Active days", String(s.activeDays)],
    ["Weigh-ins", String(s.weighIns)],
  ];
  if (s.averageSteps !== null) rows.push(["Average steps", s.averageSteps.toLocaleString()]);
  if (s.weightChangeKg !== null) {
    rows.push(["Weight change", s.weightChangeKg === 0 ? "No change" : `${s.weightChangeKg < 0 ? "−" : "+"}${formatWeight(Math.abs(s.weightChangeKg), unit)}`]);
  }
  if (s.waistChangeCm !== null) rows.push(["Waist change", `${s.waistChangeCm > 0 ? "+" : s.waistChangeCm < 0 ? "−" : ""}${Math.abs(s.waistChangeCm)} cm`]);
  return (
    <dl className="divide-y divide-line">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-baseline justify-between gap-3 py-2">
          <dt className="text-sm text-muted">{k}</dt>
          <dd className="tabular-nums text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function ChallengePage() {
  const { user, profile, weights, currentKg } = useJournal();
  const today = dayKey();
  const c = profile?.challenge;
  const [entries, setEntries] = useState<Entry[]>([]);
  const [restarting, setRestarting] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const from = c?.start ?? today;
  const to = c ? (challengeEnd(c) < today ? challengeEnd(c) : today) : today;
  useEffect(() => {
    if (!c || from > today) return;
    return store.watchEntries(user.uid, from, to, setEntries);
  }, [user.uid, c, from, to, today]);

  const summary = useMemo(
    () => (c && profile ? challengeSummary({ challenge: c, profile, entries, weights, upTo: today }) : null),
    [c, profile, entries, weights, today],
  );

  if (!profile) return null;
  const unit = profile.weightUnit;

  const header = (
    <>
      <Link href="/journal" className="text-sm font-semibold text-leaf hover:underline">‹ Today</Link>
      <h1 className="mt-2 font-display text-3xl text-ink">90-day habit challenge</h1>
    </>
  );

  if (!c || restarting) {
    return (
      <>
        {header}
        <p className="mt-2 text-ink">Thirteen weeks, one simple habit at a time. Build the habits that make weight loss easier, at a pace you choose.</p>
        <JoinForm profile={profile} currentKg={currentKg} onCancel={restarting ? () => setRestarting(false) : undefined} onDone={() => setRestarting(false)} />
      </>
    );
  }

  const status = challengeStatus(c, today);
  const complete = isComplete(c, today);
  const s = summary as ChallengeSummary;
  const weightText = s.weightChangeKg !== null && s.weightChangeKg < 0 ? `${formatWeight(-s.weightChangeKg, unit)} lighter` : null;
  const shownDay = complete ? CHALLENGE_DAYS : status.day;

  return (
    <>
      {header}

      {complete ? (
        <section className="mt-4 flex flex-col items-center rounded-2xl bg-clay px-5 py-6 text-center text-white">
          <span className="flex size-20 items-center justify-center rounded-full border-4 border-white/70 bg-white/15 font-display text-3xl">90</span>
          <p className="mt-3 font-display text-2xl">Challenge complete</p>
          <p className="mt-1 text-sm text-white/90">
            {longDate(c.start)} to {longDate(challengeEnd(c))}. Well done for sticking with it.
          </p>
        </section>
      ) : status.phase === "upcoming" ? (
        <section className="mt-4 rounded-2xl bg-leaf px-5 py-4 text-white">
          <p className="text-sm text-white/80">Starts {longDate(c.start)}</p>
          <p className="mt-1 font-display text-2xl">
            In {status.daysUntilStart} {status.daysUntilStart === 1 ? "day" : "days"}
          </p>
          <p className="mt-1 text-sm text-white/90">Week 1 is &ldquo;{THEMES[0].title}&rdquo;. Keep using your journal until then.</p>
        </section>
      ) : (
        <section className="mt-4 rounded-2xl bg-leaf px-5 py-4 text-white">
          <p className="text-sm text-white/80">
            Week {status.theme.week} of {THEMES.length} · ends {longDate(challengeEnd(c))}
          </p>
          <p className="mt-1 font-display text-2xl">Day {status.day} of {CHALLENGE_DAYS}</p>
          <p className="mt-1 text-sm text-white/90">This week: {status.theme.title}</p>
        </section>
      )}

      {status.phase !== "upcoming" ? (
        <section className="card mt-3 p-4" aria-label="Your 90 days">
          <div className="grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1" aria-hidden>
            {Array.from({ length: CHALLENGE_DAYS }, (_, i) => {
              const d = challengeDate(c, i + 1);
              const future = d > today;
              const ticked = Boolean(c.done?.[d]);
              const logged = entries.some((e) => e.date === d && e.kind === "food");
              return (
                <span
                  key={d}
                  title={d}
                  className={`aspect-square rounded-[4px] ${
                    future ? "border border-line" : ticked ? "bg-clay" : logged ? "bg-leaf" : "bg-leaf-soft"
                  } ${d === today ? "ring-2 ring-ink/40" : ""}`}
                />
              );
            })}
          </div>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-[3px] bg-clay" />Habit ticked off</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-[3px] bg-leaf" />Journal kept</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-[3px] bg-leaf-soft" />Missed</span>
          </p>
        </section>
      ) : null}

      {status.phase !== "upcoming" ? (
        <section className="card mt-3 p-4">
          <h2 className="font-semibold text-ink">{complete ? "Your 90 days" : "So far"}</h2>
          <Stats s={s} unit={unit} />
        </section>
      ) : null}

      <section id="check-in" className="mt-6 scroll-mt-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Check-ins</h2>
        <div className="mt-2 space-y-3">
          {CHECK_IN_DAYS.map((n) => {
            const done = c.checkIns?.[String(n)];
            const opens = challengeDate(c, n);
            const reply = done ? FEELINGS.find((f) => f.id === done.feeling) : null;
            if (done && reply) {
              return (
                <div key={n} className="card p-4">
                  <p className="flex items-center gap-2 font-semibold text-ink">
                    <Icon name="check" className="size-4 text-leaf" strokeWidth={2.6} />
                    Day {n} check-in · {reply.label}
                  </p>
                  <p className="mt-1 text-sm text-muted">{reply.reply}</p>
                </div>
              );
            }
            if (status.day < n || status.phase === "upcoming") {
              return (
                <div key={n} className="card p-4 text-sm text-muted">
                  <span className="font-semibold text-ink">Day {n} check-in</span> opens on {longDate(opens)}.
                </div>
              );
            }
            return (
              <div key={n} className="card border-clay p-4 ring-2 ring-clay/20">
                <p className="font-semibold text-ink">Day {n} check-in</p>
                <p className="mt-1 text-sm text-muted">Look back at your numbers above. How are you finding the challenge?</p>
                <div className="mt-3 grid gap-2">
                  {FEELINGS.map((f) => (
                    <button key={f.id} type="button" className="btn-quiet" onClick={() => void store.setChallengeCheckIn(user.uid, n, f.id, today)}>
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {status.phase !== "upcoming" ? (
        <section className="card mt-6 p-4">
          <h2 className="font-semibold text-ink">{complete ? "Share your achievement" : "Share your progress"}</h2>
          <p className="mt-1 text-sm text-muted">
            For example in the{" "}
            <a href={FACEBOOK_GROUP} target="_blank" rel="noopener noreferrer" className="font-semibold text-leaf hover:underline">
              90-day challenge Facebook group
            </a>
            . Your weight is left out unless you choose to show it.</p>
          <div className="mt-3">
            <ChallengeShare summary={s} finished={complete} day={shownDay} weightText={weightText} />
          </div>
        </section>
      ) : null}

      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">The 13 weekly themes</h2>
        <ol className="card mt-2 divide-y divide-line px-4">
          {THEMES.map((t) => {
            const current = !complete && status.phase === "active" && t.week === status.theme.week;
            const past = complete || (status.phase === "active" && t.week < status.theme.week);
            return (
              <li key={t.week} className={`py-3 ${current ? "-mx-4 bg-leaf-soft px-4" : ""}`}>
                <p className="flex items-baseline gap-2 text-ink">
                  <span className={`w-14 shrink-0 text-xs font-semibold uppercase ${past ? "text-leaf" : "text-muted"}`}>Week {t.week}</span>
                  <span className={current ? "font-semibold" : ""}>{t.title}</span>
                </p>
                {current ? (
                  <div className="ml-16 mt-1">
                    <p className="text-sm text-muted">{t.tip}</p>
                    {t.link ? (
                      <Link href={t.link.href} className="mt-1 inline-block text-sm font-semibold text-leaf hover:underline">
                        {t.link.label}
                      </Link>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      </section>

      <div className="mt-6 text-center">
        {complete ? (
          <button type="button" className="btn-quiet w-full" onClick={() => setRestarting(true)}>
            Start another 90 days
          </button>
        ) : leaving ? (
          <div className="card p-4">
            <p className="text-sm text-ink">Leave the challenge? Your journal stays as it is, and you can join again at any time.</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button type="button" className="btn-quiet" onClick={() => setLeaving(false)}>Stay in</button>
              <button type="button" className="btn" onClick={() => void store.setChallenge(user.uid, null)}>Leave</button>
            </div>
          </div>
        ) : (
          <button type="button" className="min-h-11 text-sm font-semibold text-muted hover:text-ink" onClick={() => setLeaving(true)}>
            Leave the challenge
          </button>
        )}
      </div>
    </>
  );
}
