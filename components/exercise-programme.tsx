"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import SourcesLink from "@/components/sources-link";
import { Icon } from "@/components/icons";
import { addDays, dayKey, parseDay } from "@/lib/dates";
import { LEVELS, OLDER_FROM_AGE, levelOf, programmeOf, sessionKcal, sessions, weeklyKcal, weeklyMinutes, type Session } from "@/lib/exercise-plan";
import { COOL_DOWN, DUMBBELL_WEIGHT, STRETCHES, STRETCH_HOLD, WARM_UP, type Move } from "@/lib/exercise-moves";
import { useJournal } from "@/lib/journal";
import { DAY_NAMES } from "@/lib/plans";
import { store } from "@/lib/store";
import type { Entry, ExerciseLevel } from "@/lib/types";

/** Monday is day 0 in the programme; JavaScript counts from Sunday. */
const dayIndex = (date: string) => (parseDay(date).getDay() + 6) % 7;

function logSession(uid: string, date: string, s: Session, weightKg: number) {
  return store.addEntry(uid, {
    date,
    kind: "exercise",
    name: s.name,
    minutes: s.minutes,
    calories: sessionKcal(s, weightKg),
    source: "plan",
  });
}

function MoveCard({ move, kcal }: { move: Move; kcal?: number }) {
  return (
    <li>
      <details className="rounded-xl border border-line px-3 py-1">
        <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold text-ink">
          {move.name}
          {move.dose ? <span className="font-normal text-muted">, {move.dose.toLowerCase()}</span> : null}
          {kcal ? <span className="font-normal tabular-nums text-muted"> · about {kcal} kcal</span> : null}
        </summary>
        <ol className="mb-2 list-decimal space-y-1 pl-5 text-sm text-ink">
          {move.steps.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
        <p className="text-sm text-ink">
          <span className="font-semibold text-clay">Common mistakes: </span>
          {move.mistakes.join("; ").toLowerCase().replace(/^./, (c) => c.toUpperCase())}.
        </p>
        <p className="mt-1 text-sm text-ink">
          <span className="font-semibold text-leaf">Easier: </span>
          {move.easier}
        </p>
        {move.harder ? (
          <p className="mt-1 mb-2 text-sm text-ink">
            <span className="font-semibold text-leaf">Harder: </span>
            {move.harder}
          </p>
        ) : (
          <div className="mb-2" />
        )}
      </details>
    </li>
  );
}

function Moves({ s, weightKg }: { s: Session; weightKg: number }) {
  return (
    <details className="mt-1">
      <summary className="min-h-11 cursor-pointer py-2.5 text-sm font-semibold text-leaf">
        {s.moves ? "Show the exercises" : "Show how to do it"}
      </summary>
      <p className="text-sm text-ink">
        <strong>Warm-up.</strong> {WARM_UP}
      </p>
      {s.moves ? (
        <>
          <p className="mt-2 text-sm text-ink">
            <strong>The moves.</strong> {s.detail} Tap a move to see how to do it.
          </p>
          {s.kcalPerMoveAtKg ? <p className="mt-1 text-sm text-muted">{DUMBBELL_WEIGHT}</p> : null}
          <ol className="mt-2 space-y-1.5">
            {s.moves.map((x) => (
              <MoveCard key={x.name} move={x} kcal={s.kcalPerMoveAtKg ? Math.round(s.kcalPerMoveAtKg * weightKg) : undefined} />
            ))}
          </ol>
          {s.kcalPerMoveAtKg ? (
            <p className="mt-1.5 text-sm text-muted">Calories for each move are for all its sets, with rests, at your current weight.</p>
          ) : null}
        </>
      ) : (
        <p className="mt-2 text-sm text-ink">
          <strong>The session.</strong> {s.detail}
        </p>
      )}
      <p className="mt-2 text-sm text-ink">
        <strong>Cool-down.</strong> {COOL_DOWN} {STRETCH_HOLD}
      </p>
      <ol className="mt-2 space-y-1.5">
        {STRETCHES.map((x) => (
          <MoveCard key={x.name} move={x} />
        ))}
      </ol>
    </details>
  );
}

/** When to stop, and when to see a GP first. */
function SafetyBox() {
  return (
    <section className="mt-4 rounded-2xl border border-clay/40 bg-clay-soft p-4 text-sm text-ink" aria-label="Exercise safely">
      <h2 className="font-semibold text-ink">Exercise safely</h2>
      <ul className="mt-1.5 list-disc space-y-1 pl-5">
        <li>
          Stop and get help if you have chest pain or tightness, feel faint or dizzy, have a racing or irregular heartbeat,
          or are far more breathless than usual.
        </li>
        <li>
          Speak to your GP first if you have a heart or lung condition, have had chest pain or fainting, have had recent
          surgery, are pregnant, or have not been active for a long time and have a long-term condition.
        </li>
        <li>Aching muscles for a day or two after a new session is normal. Sharp joint pain is not: stop that move.</li>
        <li>Breathe out as you push or stand up. Do not hold your breath.</li>
      </ul>
    </section>
  );
}

/** Standard or gentler: the gentler one is suggested from age 50, but anyone can switch. */
function VersionPicker() {
  const { user, profile } = useJournal();
  if (!profile) return null;
  const prog = programmeOf(profile);
  const choose = (v: "standard" | "gentler") => void store.saveProfile(user.uid, { ...profile, exerciseVersion: v });
  const options: { id: "standard" | "gentler"; label: string; detail: string }[] = [
    { id: "standard", label: "Standard", detail: "walking, jogging and body-weight strength moves" },
    { id: "gentler", label: "Gentler", detail: "lower impact, with balance moves and stretches" },
  ];
  return (
    <fieldset className="mt-3">
      <legend className="text-sm font-semibold text-ink">Programme</legend>
      <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
        {options.map((o) => {
          const on = (o.id === "gentler") === prog.gentle;
          return (
            <label key={o.id} className={`card flex cursor-pointer items-center gap-3 px-4 py-3 ${on ? "border-leaf ring-2 ring-leaf/25" : ""}`}>
              <input type="radio" name="exercise-version" className="size-4 accent-leaf" checked={on} onChange={() => choose(o.id)} />
              <span>
                <span className="font-semibold text-ink">{o.label}</span>
                <span className="text-muted">, {o.detail}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** The level choice, saved as soon as it is tapped. */
function LevelPicker({ compact = false }: { compact?: boolean }) {
  const { user, profile } = useJournal();
  if (!profile) return null;
  const current = profile.exerciseLevel ?? "none";
  const choose = (id: ExerciseLevel) => void store.saveProfile(user.uid, { ...profile, exerciseLevel: id, exerciseLevelSince: dayKey() });
  const choices = compact ? LEVELS.filter((l) => l.id !== "none") : LEVELS;
  return (
    <fieldset className="mt-3">
      <legend className="sr-only">Choose your level</legend>
      <div className="space-y-2">
        {choices.map((l) => (
          <label
            key={l.id}
            className={`card flex cursor-pointer items-center gap-3 px-4 py-3 ${current === l.id ? "border-leaf ring-2 ring-leaf/25" : ""}`}
          >
            <input type="radio" name="exercise-level" className="size-4 accent-leaf" checked={current === l.id} onChange={() => choose(l.id)} />
            <span>
              <span className="font-semibold text-ink">{l.label}</span>
              <span className="text-muted">, {l.detail}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** The 3-day dumbbell workout, which replaces the strength days when it is on. */
function DumbbellCard() {
  const { user, profile, currentKg } = useJournal();
  if (!profile) return null;
  const on = !!profile.dumbbells;
  const toggle = () => void store.saveProfile(user.uid, { ...profile, dumbbells: !on });
  const one = sessions({ level: "none", gentle: false, dumbbells: true })[0];
  return (
    <section className="card mt-4 p-5" aria-label="3-day dumbbell workout">
      <h2 className="font-semibold text-ink">3-day dumbbell workout</h2>
      <p className="mt-1 text-sm text-muted">
        A harder, whole-body workout on Monday, Wednesday and Friday, about {one.minutes} minutes each and about{" "}
        {sessionKcal(one, currentKg)} kcal at your current weight. Three different workouts work your legs, hips, chest,
        back, shoulders, arms and trunk. You need a pair of adjustable dumbbells, or two or three pairs of different
        weights. It takes the place of the strength days in your programme; your walks stay.
      </p>
      <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3">
        <input type="checkbox" className="size-5 accent-leaf" checked={on} onChange={toggle} />
        <span className="font-semibold text-ink">{on ? "In my week" : "Add it to my week"}</span>
      </label>
      {on ? (
        <p className="mt-1 text-sm text-muted">
          Already lift regularly? Start with 3 sets. New to weights? Learn the moves with light dumbbells for 2 weeks first.
        </p>
      ) : null}
    </section>
  );
}

/** The whole exercise programme: the version, the level, the week's sessions and the moves. */
export default function ExerciseProgramme() {
  const { user, profile, currentKg } = useJournal();
  const today = dayKey();
  const todayIndex = dayIndex(today);
  const monday = addDays(today, -todayIndex);
  const [week, setWeek] = useState<Entry[]>([]);
  const [changing, setChanging] = useState(false);
  useEffect(() => store.watchEntries(user.uid, monday, addDays(monday, 6), setWeek), [user.uid, monday]);
  if (!profile) return null;

  const prog = programmeOf(profile);
  const list = sessions(prog);
  const level = levelOf(profile.exerciseLevel);
  const hasLevel = !!profile.exerciseLevel && profile.exerciseLevel !== "none";
  const planned = weeklyMinutes(prog);
  const aerobicMinutes = list.filter((s) => s.kind === "aerobic").reduce((n, s) => n + s.minutes, 0);
  const plannedKcal = weeklyKcal(prog, currentKg);
  const exercise = week.filter((e) => e.kind === "exercise");
  const done = exercise.reduce((s, e) => s + (e.minutes ?? 0), 0);
  // A session counts as done once enough matching entries are logged this week.
  const logged = (name: string) => exercise.filter((e) => e.name === name).length;
  const seen: Record<string, number> = {};
  const next = LEVELS[LEVELS.findIndex((l) => l.id === level.id) + 1];
  const since = profile.exerciseLevelSince;
  const readyToMoveUp = hasLevel && next && since && addDays(since, 28) <= today;

  return (
    <>
      <SafetyBox />
      <section className="card mt-4 p-5" aria-label="Your programme">
        <h2 className="font-semibold text-ink">Your programme</h2>
        <p className="mt-1 text-sm text-muted">
          The gentler programme is lower impact and adds balance moves. It is suggested from age {OLDER_FROM_AGE}, but
          anyone can choose either.
        </p>
        <VersionPicker />
        {!hasLevel ? (
          <>
            <p className="mt-4 text-ink">Choose a level to see your week of sessions. You can change it at any time.</p>
            <LevelPicker compact />
            <p className="mt-2 text-sm text-muted">
              Your calorie gap comes from food either way. Exercise helps your heart, mood, sleep and muscle, and each
              session you log is added to that day&rsquo;s food target.
            </p>
          </>
        ) : (
          <>
            <p className="mt-4 text-ink">
              <strong>{level.label}</strong>: {aerobicMinutes} minutes of aerobic exercise and {planned - aerobicMinutes}{" "}
              minutes of strength training a week.
            </p>
            {readyToMoveUp ? (
              <p className="mt-2 rounded-xl bg-leaf-soft px-3.5 py-2.5 text-sm text-ink">
                You have been on this level for 4 weeks. If you did most sessions and they felt comfortable, try{" "}
                <button type="button" className="font-semibold text-leaf underline" onClick={() => void store.saveProfile(user.uid, { ...profile, exerciseLevel: next.id, exerciseLevelSince: today })}>
                  {next.label}
                </button>
                . Never move up while something hurts.
              </p>
            ) : null}
            {changing ? (
              <>
                <LevelPicker />
                <button type="button" className="mt-2 min-h-11 text-sm font-semibold text-leaf hover:underline" onClick={() => setChanging(false)}>
                  Done
                </button>
              </>
            ) : (
              <button type="button" className="mt-1 min-h-11 text-sm font-semibold text-leaf hover:underline" onClick={() => setChanging(true)}>
                Change my level
              </button>
            )}
          </>
        )}
      </section>

      <DumbbellCard />

      {list.length ? (
        <section className="card mt-4 p-5" aria-label="This week's sessions">
          <h2 className="font-semibold text-ink">This week</h2>
          <p className="mt-1 rounded-xl bg-leaf-soft px-3.5 py-2.5 text-ink">
            Follow it exactly and you burn about <strong className="tabular-nums">{plannedKcal.toLocaleString()} kcal</strong> a
            week at your current weight. This is an estimate. Each session you log is added to that day&rsquo;s food target.
          </p>
          <div
            className="mt-4 h-2.5 overflow-hidden rounded-full bg-leaf-soft"
            role="progressbar"
            aria-valuenow={Math.min(done, planned)}
            aria-valuemin={0}
            aria-valuemax={planned}
            aria-label="Exercise minutes logged this week"
          >
            <div className="h-full rounded-full bg-leaf" style={{ width: `${Math.min(100, (done / planned) * 100)}%` }} />
          </div>
          <p className="mt-1.5 text-sm tabular-nums text-muted">
            {done} of {planned} minutes logged this week
          </p>
          <ul className="mt-3 divide-y divide-line">
            {list.map((s) => {
              const nth = (seen[s.name] = (seen[s.name] ?? 0) + 1);
              const isDone = logged(s.name) >= nth;
              return (
                <li key={`${s.day}|${s.name}`} className="py-3">
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-muted">
                        {DAY_NAMES[s.day]}
                        {s.day === todayIndex ? " (today)" : ""}
                      </p>
                      <p className={`font-semibold ${isDone ? "text-muted line-through" : "text-ink"}`}>
                        {s.name}, {s.minutes} minutes
                      </p>
                      <p className="text-sm tabular-nums text-muted">about {sessionKcal(s, currentKg)} kcal</p>
                    </div>
                    {isDone ? (
                      <span className="text-sm font-semibold text-leaf">Done</span>
                    ) : (
                      <button
                        type="button"
                        className="min-h-11 rounded-xl border border-line px-3 text-sm font-semibold text-leaf hover:border-leaf"
                        onClick={() => void logSession(user.uid, today, s, currentKg)}
                      >
                        I did this
                      </button>
                    )}
                  </div>
                  <Moves s={s} weightKg={currentKg} />
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-sm text-muted">The days not listed are rest days.</p>
        </section>
      ) : null}

      {list.length ? (
        <section className="card mt-4 p-5 text-sm text-ink" aria-label="Making progress">
          <h2 className="font-semibold text-ink">Making progress</h2>
          <ul className="mt-1.5 list-disc space-y-1 pl-5">
            <li>
              A move: when you can do the top number of repeats with good form in every set, two sessions running, use the
              harder version or a heavier weight.
            </li>
            <li>A level: after 4 weeks, if you did most sessions and they felt comfortable, move up a level.</li>
            <li>Once you reach your target, keep moving every day. Steps, walking and the programme all count.</li>
          </ul>
        </section>
      ) : null}

      <div className="mt-3">
        <SourcesLink anchor="exercise">Where the exercise programme comes from, with sources</SourcesLink>
      </div>
    </>
  );
}

/** A small card on the Today page: the session planned for the day shown, or a way to choose a programme. */
export function ExerciseToday({ date, entries }: { date: string; entries: Entry[] }) {
  const { user, profile, currentKg } = useJournal();
  if (!profile) return null;
  const list = sessions(programmeOf(profile));
  const idx = dayIndex(date);
  const todays = list.filter((s) => s.day === idx);
  const next = list.find((s) => s.day > idx) ?? list[0];
  const loggedNames = entries.filter((e) => e.kind === "exercise").map((e) => e.name);

  return (
    <section className="card mt-3 p-4" aria-label="Exercise programme">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 font-semibold text-ink">
          <Icon name="exercise" className="size-4 text-leaf" />
          Exercise programme
        </p>
        <Link href="/journal/exercise" className="min-h-11 content-center text-sm font-semibold text-leaf hover:underline">
          {list.length ? "See the week" : "Choose"}
        </Link>
      </div>
      {!list.length ? (
        <p className="text-sm text-muted">
          A simple week of walking and strength sessions, a gentler version, and a 3-day dumbbell workout.{" "}
          <Link href="/journal/exercise" className="font-semibold text-leaf hover:underline">Choose your level</Link>
        </p>
      ) : todays.length ? (
        <ul className="divide-y divide-line">
          {todays.map((s) => {
            const isDone = loggedNames.includes(s.name);
            return (
              <li key={s.name} className="py-2">
                <div className="flex items-center gap-3">
                  <p className={`min-w-0 flex-1 ${isDone ? "text-muted line-through" : "text-ink"}`}>
                    {s.name}, {s.minutes} minutes
                    <span className="block text-sm tabular-nums text-muted no-underline">about {sessionKcal(s, currentKg)} kcal</span>
                  </p>
                  {isDone ? (
                    <span className="text-sm font-semibold text-leaf">Done</span>
                  ) : (
                    <button
                      type="button"
                      className="min-h-11 rounded-xl border border-line px-3 text-sm font-semibold text-leaf hover:border-leaf"
                      onClick={() => void logSession(user.uid, date, s, currentKg)}
                    >
                      I did this
                    </button>
                  )}
                </div>
                <Moves s={s} weightKg={currentKg} />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted">
          Rest day. Next: {next.name.toLowerCase()} on {DAY_NAMES[next.day]}.
        </p>
      )}
    </section>
  );
}
