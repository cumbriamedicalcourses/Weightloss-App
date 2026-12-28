"use client";

import { originOf, sourceFields, sourceTag, type SourceTag } from "@/lib/food-source";
import { nudgeFor, remindersOf } from "@/lib/reminders";
import Link from "next/link";
import SourcesLink from "@/components/sources-link";
import { FastingToday } from "@/components/fasting-card";
import { StepsToday } from "@/components/steps-card";
import { ExerciseToday } from "@/components/exercise-programme";
import { ChallengeToday } from "@/components/challenge-card";
import { AppTourBox } from "@/components/app-tour";
import DeficitCard from "@/components/deficit-card";
import MealPlanCard from "@/components/meal-plan-card";
import { dayBonus } from "@/lib/deficit";
import { useEffect, useState } from "react";
import AddExercise from "@/components/add-exercise";
import AddDrink from "@/components/add-drink";
import AddFood from "@/components/add-food";
import SaveMeal from "@/components/save-meal";
import { addDays, dayKey, friendlyDay, parseDay } from "@/lib/dates";
import { target as planTarget } from "@/lib/target";
import { breastfeedingLossFrom, isBreastfeeding, isPregnant, latePregnancy } from "@/lib/maternity";
import { formatWeight, proteinTarget } from "@/lib/calc";
import { WATER_GOAL, totalUnits } from "@/lib/drinks";
import { useJournal } from "@/lib/journal";
import { store } from "@/lib/store";
import type { Entry, Meal } from "@/lib/types";
import { Icon, type IconName } from "@/components/icons";
import { STREAK_WINDOW_DAYS, streak } from "@/lib/milestones";

const MEAL_LABEL: Record<Meal, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snacks",
};
const MEAL_ORDER: Meal[] = ["breakfast", "lunch", "dinner", "snack"];
const MEAL_ICON: Record<Meal, IconName> = {
  breakfast: "breakfast",
  lunch: "lunch",
  dinner: "dinner",
  snack: "snack",
};

/** A ring that fills as the day's calories are eaten, with what is left in the middle. */
function CalorieRing({ pct, left, over }: { pct: number; left: number; over: boolean }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative size-40 shrink-0">
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
        <circle cx="60" cy="60" r={r} fill="none" strokeWidth="11" className="stroke-leaf-soft" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          className={`transition-[stroke-dashoffset] duration-700 ${over ? "stroke-clay" : "stroke-leaf"}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`font-display text-4xl leading-none tabular-nums ${over ? "text-clay" : "text-leaf"}`}>
          {Math.abs(left).toLocaleString()}
        </span>
        <span className="mt-1 text-xs text-muted">{over ? "kcal over" : "kcal left"}</span>
      </div>
    </div>
  );
}

function SourceLabel({ tag }: { tag: SourceTag }) {
  const cls = "text-xs text-muted";
  return tag.href ? (
    <a href={tag.href} target="_blank" rel="noopener noreferrer" title={tag.title} className={`${cls} underline decoration-dotted underline-offset-2 hover:text-ink`}>
      {tag.label}
    </a>
  ) : (
    <span title={tag.title} className={cls}>{tag.label}</span>
  );
}

function Row({ entry, onDelete }: { entry: Entry; onDelete: () => void }) {
  const base = entry.kind === "exercise" ? (entry.minutes ? `${entry.minutes} minutes` : "") : entry.portion;
  const tag = entry.kind === "food" ? sourceTag(originOf(entry), entry.ref) : null;
  const detail = entry.units ? [base, `${entry.units} ${entry.units === 1 ? "unit" : "units"}`].filter(Boolean).join(" · ") : base;
  return (
    <li className="flex items-center gap-3 border-b border-line py-3 last:border-b-0">
      <div className="min-w-0 flex-1">
        <p className="truncate text-ink">{entry.name}</p>
        {detail || tag ? (
          <p className="text-sm text-muted">
            {detail}
            {detail && tag ? " · " : null}
            {tag ? <SourceLabel tag={tag} /> : null}
          </p>
        ) : null}
      </div>
      <span className={`tabular-nums ${entry.kind === "exercise" ? "text-leaf" : "text-ink"}`}>
        {entry.kind === "exercise" ? "−" : ""}
        {entry.calories}
      </span>
      <button
        type="button"
        aria-label={`Delete ${entry.name}`}
        className="-mr-2 flex size-11 items-center justify-center rounded-lg text-xl leading-none text-muted hover:text-clay"
        onClick={onDelete}
      >
        ×
      </button>
    </li>
  );
}

export default function TodayPage() {
  const { user, profile, weights, target, currentKg } = useJournal();
  // The journal only renders in the browser after sign-in, so reading storage here is safe.
  const [dismissed, setDismissed] = useState<string | null>(() => {
    try {
      const raw = localStorage.getItem("wlj:nudge");
      const day = dayKey();
      return raw?.startsWith(`${day}|`) ? raw.slice(day.length + 1) : null;
    } catch {
      return null;
    }
  });
  const [date, setDate] = useState(dayKey);
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [sheet, setSheet] = useState<"food" | "exercise" | "drink" | null>(null);

  const [saving, setSaving] = useState<Meal | null>(null);
  const [dayBefore, setDayBefore] = useState<Entry[]>([]);
  const [recent, setRecent] = useState<Entry[]>([]);

  useEffect(() => store.watchEntries(user.uid, date, date, setEntries), [user.uid, date]);
  useEffect(() => {
    const prev = addDays(date, -1);
    return store.watchEntries(user.uid, prev, prev, setDayBefore);
  }, [user.uid, date]);

  useEffect(() => {
    const t = dayKey();
    return store.watchEntries(user.uid, addDays(t, -STREAK_WINDOW_DAYS), t, setRecent);
  }, [user.uid]);

  if (!profile) return null;

  const list = entries ?? [];
  const food = list.filter((e) => e.kind === "food");
  const exercise = list.filter((e) => e.kind === "exercise");
  const eaten = food.reduce((s, e) => s + e.calories, 0);
  const burned = exercise.reduce((s, e) => s + e.calories, 0);
  // The base target allows for a day of mostly sitting. Steps and the extra
  // burn of logged exercise are added to the day's food target, with steps
  // from logged walks and runs counted once.
  const bonus = dayBonus(profile, list, date, currentKg);
  const allowance = target + bonus.kcal;
  const left = allowance - eaten;
  const over = left < 0;
  const pct = allowance > 0 ? Math.min(100, Math.round((eaten / allowance) * 100)) : 0;
  const isToday = date === dayKey();
  const unit = profile.weightUnit;
  const plan = planTarget(profile, currentKg, dayKey());
  const run = streak(recent, dayKey()).current;

  const sum = (k: "protein" | "carbs" | "fat") => Math.round(food.reduce((s, e) => s + (e[k] ?? 0), 0));
  const protein = sum("protein");
  const proteinGoal = proteinTarget(currentKg);
  const withoutMacros = food.filter((e) => !e.units && e.protein === undefined && e.carbs === undefined && e.fat === undefined).length;
  const units = totalUnits(food);
  const water = profile.water?.[date] ?? 0;
  const setWater = (n: number) => void store.setWater(user.uid, date, Math.max(0, Math.min(20, n)));
  const toCopy = dayBefore.filter((e) => e.kind === "food");

  function copyDayBefore() {
    for (const e of toCopy) {
      void store.addEntry(user.uid, {
        date,
        kind: "food",
        name: e.name,
        calories: e.calories,
        meal: e.meal,
        portion: e.portion,
        protein: e.protein,
        carbs: e.carbs,
        fat: e.fat,
        units: e.units,
        source: "copy",
        ...sourceFields(e),
      });
    }
  }

  // One reminder at most, only on today's page, and "Not now" hides it for the rest of the day.
  const today = dayKey();
  const nudge =
    profile && isToday && entries
      ? nudgeFor({ reminders: remindersOf(profile), weights, todayEntries: entries, today, hour: new Date().getHours() })
      : null;
  function dismiss(id: string) {
    setDismissed(id);
    try {
      localStorage.setItem("wlj:nudge", `${today}|${id}`);
    } catch {}
  }

  function go(n: number) {
    setEntries(null);
    setDate((d) => addDays(d, n));
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Previous day" className="flex size-11 items-center justify-center rounded-lg text-2xl text-muted hover:text-ink" onClick={() => go(-1)}>
          ‹
        </button>
        <div className="flex flex-col items-center">
          <h1 className="font-display text-2xl text-ink">{friendlyDay(date)}</h1>
          {run >= 2 ? (
            <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-clay-soft px-2.5 py-0.5 text-xs font-semibold text-clay">
              <Icon name="flame" className="size-3.5" />
              {run}-day streak
            </p>
          ) : null}
        </div>
        <button
          type="button"
          aria-label="Next day"
          disabled={isToday}
          className="flex size-11 items-center justify-center rounded-lg text-2xl text-muted hover:text-ink disabled:opacity-30"
          onClick={() => go(1)}
        >
          ›
        </button>
      </div>

      {nudge && dismissed !== nudge.id ? (
        <section className="mt-4 rounded-2xl border border-clay/40 bg-clay-soft px-5 py-4" aria-label="Reminder">
          <p className="font-semibold text-ink">{nudge.title}</p>
          <p className="mt-0.5 text-sm text-ink">{nudge.body}</p>
          <div className="mt-3 flex items-center gap-4">
            {nudge.href ? (
              <Link href={nudge.href} className="btn">{nudge.action}</Link>
            ) : (
              <button type="button" className="btn" onClick={() => setSheet("food")}>{nudge.action}</button>
            )}
            <button type="button" className="min-h-11 text-sm font-semibold text-muted hover:text-ink" onClick={() => dismiss(nudge.id)}>
              Not now
            </button>
          </div>
        </section>
      ) : null}

      {profile.activity && !profile.targetNoticeSeen ? (
        <section className="mt-4 rounded-2xl border border-leaf/40 bg-leaf-soft px-5 py-4" aria-label="A change to your target">
          <p className="font-semibold text-ink">We have changed how your calorie target is worked out</p>
          <p className="mt-1 text-sm text-ink">
            Your target now starts from a day of mostly sitting, and the steps and exercise you record are added to what
            you can eat that day. Before, it used the activity level you chose
            {profile.activity !== "sedentary" ? ", so your starting target may now be lower" : ""}. This counts your
            activity from what you actually do, and stops everyday walking being counted twice.
          </p>
          <p className="mt-2 text-sm text-ink">
            Record your steps and exercise each day to get the extra. If your job is physically active, such as building,
            care or warehouse work, say so in your profile.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <Link href="/journal/profile#p-job" className="btn" onClick={() => void store.saveProfile(user.uid, { ...profile, targetNoticeSeen: true })}>
              Check my profile
            </Link>
            <button
              type="button"
              className="min-h-11 text-sm font-semibold text-muted hover:text-ink"
              onClick={() => void store.saveProfile(user.uid, { ...profile, targetNoticeSeen: true })}
            >
              Got it
            </button>
          </div>
        </section>
      ) : null}

      <section className="mt-4 rounded-2xl bg-leaf px-5 py-4 text-white" aria-label="Your target">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-sm text-white/80">Your target</p>
          <Link href="/journal/plan" className="text-sm font-semibold text-white underline underline-offset-4">
            Your plan
          </Link>
        </div>
        {isPregnant(profile) ? (
          <>
            <p className="mt-1 font-display text-2xl">Healthy eating while you&apos;re pregnant</p>
            <p className="mt-1 text-sm text-white/90">
              About {target.toLocaleString()} kcal a day
              {latePregnancy(profile) ? ", including 200 extra for the last 3 months" : ""}. There is no weight-loss
              target in pregnancy. Eat to your appetite, and your midwife will check your weight.{" "}
              <Link href="/journal/plans" className="font-semibold underline underline-offset-4">Pregnancy meal plans</Link>
            </p>
          </>
        ) : isBreastfeeding(profile) && plan.paceKg === 0 ? (
          <>
            <p className="mt-1 font-display text-2xl">Healthy eating while breastfeeding</p>
            <p className="mt-1 text-sm text-white/90">
              About {target.toLocaleString()} kcal a day, including 330 extra for breastfeeding.
              {breastfeedingLossFrom(profile) && dayKey() < (breastfeedingLossFrom(profile) as string)
                ? " Gentle weight loss can start after your 6 to 8 week check."
                : " Choose a pace in your profile if you would like to lose weight gently."}{" "}
              <Link href="/journal/plans" className="font-semibold underline underline-offset-4">Breastfeeding meal plans</Link>
            </p>
          </>
        ) : plan.reached ? (
          <p className="mt-1 font-display text-2xl">You have reached {formatWeight(profile.goalWeightKg, unit)}. Well done.</p>
        ) : (
          <>
            <p className="mt-1 font-display text-2xl">
              {formatWeight(profile.goalWeightKg, unit)}
              {plan.date
                ? ` by ${parseDay(plan.date).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}`
                : ""}
            </p>
            <p className="mt-1 text-sm text-white/90">
              {formatWeight(plan.toGoKg, unit)} to go
              {plan.paceKg > 0 ? ` · about ${formatWeight(plan.paceKg, unit)} a week` : ""}
              {plan.deficit > 0 ? ` · ${plan.deficit.toLocaleString()} kcal a day below what you burn` : ""}
              {plan.deficit > 0 ? ". Steps and exercise add to what you can eat" : ""}
            </p>
          </>
        )}
      </section>

      {profile.maternity ? <MealPlanCard date={date} /> : null}

      <section className="card mt-4 p-5" aria-label="Calories for the day">
        <div
          className="flex items-center gap-5"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Share of today's calories eaten"
          aria-valuetext={`${Math.abs(left).toLocaleString()} kcal ${over ? "over" : "left"}`}
        >
          <CalorieRing pct={pct} left={left} over={over} />
          <dl className="min-w-0 flex-1 space-y-3">
            <div className="flex items-baseline justify-between gap-2 border-b border-line pb-2">
              <dt className="text-sm text-muted">Target</dt>
              <dd className="text-lg tabular-nums text-ink">{target.toLocaleString()}</dd>
            </div>
            {bonus.stepKcal > 0 ? (
              <div className="flex items-baseline justify-between gap-2 border-b border-line pb-2">
                <dt className="text-sm text-muted">From steps</dt>
                <dd className="text-lg tabular-nums text-leaf">+{bonus.stepKcal.toLocaleString()}</dd>
              </div>
            ) : null}
            {bonus.exerciseKcal > 0 ? (
              <div className="flex items-baseline justify-between gap-2 border-b border-line pb-2">
                <dt className="text-sm text-muted">From exercise</dt>
                <dd className="text-lg tabular-nums text-leaf">+{bonus.exerciseKcal.toLocaleString()}</dd>
              </div>
            ) : null}
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-sm text-muted">Eaten</dt>
              <dd className="text-lg tabular-nums text-ink">{eaten.toLocaleString()}</dd>
            </div>
          </dl>
        </div>
        {!isToday && food.length && !over ? (
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-clay-soft px-3 py-1 text-sm font-semibold text-clay">
            <Icon name="check" className="size-4" strokeWidth={2.4} />
            Within your target. Well done.
          </p>
        ) : null}
        {bonus.kcal > 0 || bonus.steps > 0 ? (
          <div className="mt-4 rounded-xl bg-leaf-soft px-4 py-3 text-sm text-ink">
            {bonus.kcal > 0 ? (
              <p className="font-semibold tabular-nums">
                Target {target.toLocaleString()}
                {bonus.stepKcal > 0 ? ` + ${bonus.stepKcal.toLocaleString()} from steps` : ""}
                {bonus.exerciseKcal > 0 ? ` + ${bonus.exerciseKcal.toLocaleString()} from exercise` : ""} ={" "}
                {allowance.toLocaleString()} kcal
              </p>
            ) : null}
            <details className={`group ${bonus.kcal > 0 ? "mt-1" : ""}`}>
              <summary className="cursor-pointer list-none text-sm font-semibold text-leaf [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">How this is worked out ›</span>
                <span className="hidden group-open:inline">Hide the details</span>
              </summary>
            <p className="mt-1">
              {bonus.steps > 0 ? `Your ${bonus.steps.toLocaleString()} steps burn about ${bonus.allStepKcal.toLocaleString()} kcal.` : ""}
              {bonus.steps > 0 && bonus.stepsCounted < bonus.steps
                ? ` Steps during the walks and runs you logged are counted once, with your exercise.`
                : ""}
              {burned > 0 ? ` Your exercise burns about ${burned.toLocaleString()} kcal, of which ${bonus.exerciseKcal.toLocaleString()} is extra to what your body uses anyway, so that is what is added.` : ""}
            </p>
            <p className="mt-1 text-xs text-muted">
              These are estimates. The extra calories are yours to eat if you are hungry, but don&rsquo;t treat them as a
              reason to overeat: leaving some uneaten helps you lose weight a little faster.{" "}
              <Link href="/how-we-calculate#steps" className="font-semibold text-leaf underline-offset-4 hover:underline">
                How this is worked out
              </Link>
            </p>
            </details>
          </div>
        ) : isToday && food.length ? (
          <p className="mt-3 text-xs text-muted">
            Your target allows for a day of mostly sitting. Record your steps and exercise and they are added to what you
            can eat today.
          </p>
        ) : null}
        <SourcesLink anchor="target">How your target is worked out, with sources</SourcesLink>
      </section>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <button type="button" className="btn" onClick={() => setSheet("food")}>
          <Icon name="lunch" /> Add food
        </button>
        <button type="button" className="btn-quiet" onClick={() => setSheet("exercise")}>
          <Icon name="exercise" className="size-5 text-leaf" /> Add exercise
        </button>
      </div>

      {food.length ? (
        <section className="card mt-3 p-4" aria-label="Protein, carbs and fat for the day">
          <dl className="grid grid-cols-3 text-center">
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted">Protein</dt>
              <dd className="mt-0.5 tabular-nums text-ink">
                <span className="text-lg">{protein}</span>
                <span className="text-sm text-muted"> / {proteinGoal} g</span>
              </dd>
            </div>
            <div className="border-x border-line">
              <dt className="text-xs uppercase tracking-wide text-muted">Carbs</dt>
              <dd className="mt-0.5 tabular-nums text-ink">
                <span className="text-lg">{sum("carbs")}</span>
                <span className="text-sm text-muted"> g</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted">Fat</dt>
              <dd className="mt-0.5 tabular-nums text-ink">
                <span className="text-lg">{sum("fat")}</span>
                <span className="text-sm text-muted"> g</span>
              </dd>
            </div>
          </dl>
          <div
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-leaf-soft"
            role="progressbar"
            aria-valuenow={Math.min(100, Math.round((protein / proteinGoal) * 100))}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Share of today's protein goal eaten"
          >
            <div className="h-full rounded-full bg-leaf" style={{ width: `${Math.min(100, (protein / proteinGoal) * 100)}%` }} />
          </div>
          {withoutMacros ? (
            <p className="mt-2 text-xs text-muted">
              {withoutMacros === 1 ? "1 food has" : `${withoutMacros} foods have`} no protein, carbs or fat figures, so these totals may be low.
            </p>
          ) : null}
          <SourcesLink anchor="protein" className="mt-2">Why {proteinGoal} g of protein, with sources</SourcesLink>
        </section>
      ) : null}

      <Link
        href="/journal/coach"
        className="mt-3 flex items-center gap-3 rounded-2xl border border-clay/30 bg-clay-soft p-4 transition hover:border-clay"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-clay text-white">
          <Icon name="coach" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink">Ask your coach</span>
          <span className="block text-sm text-muted">Questions about your eating, weight or exercise, answered using your journal</span>
        </span>
        <span className="shrink-0 rounded-full bg-clay px-3.5 py-1.5 text-sm font-semibold text-white">Ask</span>
      </Link>

      {entries && !list.length ? (
        <p className="mt-10 text-center text-muted">
          Nothing written down {isToday ? "yet today" : "for this day"}. Add your first meal to begin.
        </p>
      ) : null}

      {entries && !food.length && toCopy.length ? (
        <button type="button" className="btn-quiet mx-auto mt-4 flex" onClick={copyDayBefore}>
          Copy {isToday ? "yesterday's" : "the day before's"} food ({toCopy.length} {toCopy.length === 1 ? "item" : "items"})
        </button>
      ) : null}

      {MEAL_ORDER.map((meal) => {
        const rows = food.filter((e) => (e.meal ?? "snack") === meal);
        if (!rows.length) return null;
        return (
          <section key={meal} className="mt-6">
            <div className="flex items-baseline justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted">
                <span className="flex size-7 items-center justify-center rounded-lg bg-card text-leaf">
                  <Icon name={MEAL_ICON[meal]} className="size-4" />
                </span>
                {MEAL_LABEL[meal]}
              </h2>
              <span className="text-sm tabular-nums text-muted">{rows.reduce((s, e) => s + e.calories, 0)} kcal</span>
            </div>
            <div className="card mt-2 px-4">
              <ul>
                {rows.map((e) => (
                  <Row key={e.id} entry={e} onDelete={() => void store.deleteEntry(user.uid, e.id)} />
                ))}
              </ul>
              <button
                type="button"
                className="min-h-11 w-full border-t border-line text-sm font-semibold text-leaf hover:underline"
                onClick={() => setSaving(meal)}
              >
                Save this meal to use again
              </button>
            </div>
          </section>
        );
      })}

      {exercise.length ? (
        <section className="mt-6">
          <div className="flex items-baseline justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted">
              <span className="flex size-7 items-center justify-center rounded-lg bg-card text-leaf">
                <Icon name="exercise" className="size-4" />
              </span>
              Exercise
            </h2>
            <span className="text-sm tabular-nums text-muted">{burned} kcal</span>
          </div>
          <ul className="card mt-2 px-4">
            {exercise.map((e) => (
              <Row key={e.id} entry={e} onDelete={() => void store.deleteEntry(user.uid, e.id)} />
            ))}
          </ul>
        </section>
      ) : null}


      <section className="card mt-3 p-4" aria-label="Water and alcohol for the day">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-ink">
              <Icon name="water" className="size-4 text-leaf" />
              Water <span className="tabular-nums text-muted">{water} of {WATER_GOAL} glasses</span>
            </p>
            <div className="mt-2 flex gap-1" aria-hidden>
              {Array.from({ length: WATER_GOAL }, (_, i) => (
                <span key={i} className={`h-2 flex-1 rounded-full ${i < water ? "bg-leaf" : "bg-leaf-soft"}`} />
              ))}
            </div>
          </div>
          <button
            type="button"
            aria-label="One glass of water fewer"
            disabled={!water}
            className="flex size-11 items-center justify-center rounded-xl border border-line text-xl text-ink hover:border-leaf disabled:opacity-40"
            onClick={() => setWater(water - 1)}
          >
            −
          </button>
          <button
            type="button"
            aria-label="Add a glass of water"
            className="flex size-11 items-center justify-center rounded-xl bg-leaf text-xl text-white hover:bg-leaf-dark"
            onClick={() => setWater(water + 1)}
          >
            +
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
          <p className="text-ink">
            Alcohol <span className="tabular-nums text-muted">{units} {units === 1 ? "unit" : "units"}</span>
          </p>
          <button type="button" className="min-h-11 text-sm font-semibold text-leaf hover:underline" onClick={() => setSheet("drink")}>
            Add an alcoholic drink
          </button>
        </div>
        <SourcesLink anchor="water" className="mt-1">Water and alcohol guidance, with sources</SourcesLink>
      </section>

      <StepsToday key={date} date={date} />
      <ExerciseToday date={date} entries={list} />
      <FastingToday key={`fast-${date}`} date={date} />

      <ChallengeToday date={date} />

      {profile.maternity ? null : <MealPlanCard date={date} />}

      <AppTourBox />

      <DeficitCard
        profile={profile}
        entries={[...recent.filter((e) => e.date !== date), ...list]}
        date={date}
        weightKg={currentKg}
        isToday={isToday}
      />

      {sheet === "food" ? <AddFood date={date} onClose={() => setSheet(null)} /> : null}
      {saving ? (
        <SaveMeal
          uid={user.uid}
          entries={food.filter((e) => (e.meal ?? "snack") === saving)}
          existing={profile.savedMeals ?? []}
          onClose={() => setSaving(null)}
        />
      ) : null}
      {sheet === "drink" ? <AddDrink uid={user.uid} date={date} onClose={() => setSheet(null)} /> : null}
      {sheet === "exercise" ? <AddExercise date={date} onClose={() => setSheet(null)} /> : null}
    </>
  );
}
