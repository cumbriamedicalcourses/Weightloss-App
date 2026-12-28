"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import SourcesLink from "@/components/sources-link";
import { Icon } from "@/components/icons";
import { addDays, dayKey, parseDay } from "@/lib/dates";
import { LEVELS, OLDER_FROM_AGE, isOlder, levelOf, sessionKcal, sessions, weeklyKcal, weeklyMinutes, type Session } from "@/lib/exercise-plan";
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

function Moves({ s }: { s: Session }) {
  if (!s.exercises) return <p className="mt-1 text-sm text-muted">{s.detail}</p>;
  return (
    <details className="mt-1">
      <summary className="min-h-11 cursor-pointer py-2.5 text-sm font-semibold text-leaf">Show the exercises</summary>
      <p className="text-sm text-ink">{s.detail}</p>
      <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-sm text-ink">
        {s.exercises.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ol>
    </details>
  );
}

/** The level choice, saved as soon as it is tapped. */
function LevelPicker({ compact = false }: { compact?: boolean }) {
  const { user, profile } = useJournal();
  if (!profile) return null;
  const current = profile.exerciseLevel ?? "none";
  const choose = (id: ExerciseLevel) => void store.saveProfile(user.uid, { ...profile, exerciseLevel: id });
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

/** The whole exercise programme: the level, the week's sessions and the moves. */
export default function ExerciseProgramme() {
  const { user, profile, currentKg } = useJournal();
  const today = dayKey();
  const todayIndex = dayIndex(today);
  const monday = addDays(today, -todayIndex);
  const [week, setWeek] = useState<Entry[]>([]);
  const [changing, setChanging] = useState(false);
  useEffect(() => store.watchEntries(user.uid, monday, addDays(monday, 6), setWeek), [user.uid, monday]);
  if (!profile) return null;

  const older = isOlder(profile.birthYear, new Date().getFullYear());
  const list = sessions(profile.exerciseLevel, older);
  const level = levelOf(profile.exerciseLevel);
  const planned = weeklyMinutes(profile.exerciseLevel, older);
  const aerobicMinutes = list.filter((s) => s.kind === "aerobic").reduce((n, s) => n + s.minutes, 0);
  const plannedKcal = weeklyKcal(profile.exerciseLevel, currentKg, older);
  const exercise = week.filter((e) => e.kind === "exercise");
  const done = exercise.reduce((s, e) => s + (e.minutes ?? 0), 0);
  // A session counts as done once enough matching entries are logged this week.
  const logged = (name: string) => exercise.filter((e) => e.name === name).length;
  const seen: Record<string, number> = {};
  const version = older ? `for people aged ${OLDER_FROM_AGE} and over` : `for people under ${OLDER_FROM_AGE}`;

  return (
    <>
      <section className="card mt-4 p-5" aria-label="Your programme">
        <h2 className="font-semibold text-ink">Your programme</h2>
        <p className="mt-1 text-sm text-muted">
          There are two versions, one for people under {OLDER_FROM_AGE} and a lower-impact one with balance work for
          people aged {OLDER_FROM_AGE} and over. You get the one {version}, from your year of birth.
        </p>
        {!list.length ? (
          <>
            <p className="mt-3 text-ink">Choose a level to see your week of sessions. You can change it at any time.</p>
            <LevelPicker compact />
            <p className="mt-2 text-sm text-muted">
              Your calorie gap comes from food either way. Exercise helps your heart, mood, sleep and muscle, and each
              session you log is added to that day&rsquo;s food target.
            </p>
          </>
        ) : (
          <>
            <p className="mt-3 text-ink">
              <strong>{level.label}</strong>: {aerobicMinutes} minutes of aerobic exercise and {planned - aerobicMinutes}{" "}
              minutes of strength training a week.
            </p>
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
                  <Moves s={s} />
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-sm text-muted">
            The days not listed are rest days. Start each session with 5 minutes of easy movement, and stop if you feel
            pain, chest tightness or dizziness. Speak to your GP before starting if you have a heart condition, chest pain,
            dizziness, a joint problem, or are pregnant.
          </p>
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
  const older = isOlder(profile.birthYear, new Date().getFullYear());
  const list = sessions(profile.exerciseLevel, older);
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
          A simple week of walking and strength sessions, with a version for people aged {OLDER_FROM_AGE} and over.{" "}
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
                <Moves s={s} />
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
