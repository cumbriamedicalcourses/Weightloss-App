"use client";

import Link from "next/link";
import { useState } from "react";
import SourcesLink from "@/components/sources-link";
import { dayKey } from "@/lib/dates";
import { CUISINES, DISHES, GUIDES, dish, mealNow, total, type Cuisine, type Dish } from "@/lib/eating-out";
import { useJournal } from "@/lib/journal";
import { store } from "@/lib/store";
import type { Meal } from "@/lib/types";

const MEALS: { id: Meal; label: string }[] = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "snack", label: "Snack" },
];

const SOURCES = [
  {
    text: "Public Health England. McCance and Widdowson's The Composition of Foods Integrated Dataset (CoFID), 2021. Every calorie and nutrient figure in this guide, with the food code shown on each dish.",
    href: "https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid",
  },
  {
    text: "Robinson E, Jones A, Whitelock V, Mead BR, Haynes A. (Over)eating out at major UK restaurant chains: observational study of energy content of main meals. BMJ 2018;363:k4982.",
    href: "https://doi.org/10.1136/bmj.k4982",
  },
  {
    text: "Department of Health and Social Care. Calorie labelling in the out of home sector: implementation guidance. The Calorie Labelling (Out of Home Sector) (England) Regulations 2021.",
    href: "https://www.gov.uk/government/publications/calorie-labelling-in-the-out-of-home-sector/calorie-labelling-in-the-out-of-home-sector-implementation-guidance",
  },
];

function Order({ title, ids, tone }: { title: string; ids: string[]; tone: "usual" | "lighter" }) {
  return (
    <div className={`rounded-xl p-3 ${tone === "lighter" ? "bg-leaf-soft" : "bg-paper"}`}>
      <p className={`text-xs font-semibold uppercase tracking-wide ${tone === "lighter" ? "text-leaf" : "text-muted"}`}>{title}</p>
      <p className="mt-1 font-display text-2xl tabular-nums text-ink">{total(ids).toLocaleString()} <span className="text-sm font-sans text-muted">kcal</span></p>
      <ul className="mt-2 space-y-1 text-sm text-ink">
        {ids.map((id) => {
          const d = dish(id);
          return (
            <li key={id} className="flex gap-2">
              <span className="min-w-0 flex-1">{d.name.split(",")[0]}</span>
              <span className="tabular-nums text-muted">{d.calories}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function EatingOutPage() {
  const { user, profile } = useJournal();
  const [cuisine, setCuisine] = useState<Cuisine>("indian");
  const [meal, setMeal] = useState<Meal>(() => mealNow());
  const [added, setAdded] = useState<Record<string, boolean>>({});

  if (!profile) return null;

  const guide = GUIDES[cuisine];
  const dishes = DISHES.filter((d) => d.cuisine === cuisine);
  const saving = total(guide.usual) - total(guide.lighter);
  const today = dayKey();

  function log(list: { d: Dish; half?: boolean }[], key: string) {
    for (const { d, half } of list) {
      const f = half ? 0.5 : 1;
      void store.addEntry(user.uid, {
        date: today,
        kind: "food",
        meal,
        name: d.name,
        portion: half ? `Half of ${d.portion.charAt(0).toLowerCase()}${d.portion.slice(1)}` : d.portion,
        calories: Math.round(d.calories * f),
        protein: Math.round(d.protein * f),
        carbs: Math.round(d.carbs * f),
        fat: Math.round(d.fat * f),
        origin: "cofid",
        ref: d.code,
      });
    }
    setAdded((a) => ({ ...a, [key]: true }));
  }

  const logOrder = (ids: string[], key: string) => log(ids.map((id) => ({ d: dish(id) })), `${cuisine}|${key}`);

  return (
    <>
      <Link href="/journal/plans" className="text-sm font-semibold text-leaf">‹ Plans</Link>
      <h1 className="mt-2 font-display text-2xl text-ink">Eating out and takeaways</h1>
      <p className="mt-1 text-muted">
        Calories for popular UK takeaway and restaurant dishes, and simple swaps that keep the meal you enjoy. Add any
        dish or order to today&apos;s journal in one tap.
      </p>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Type of food">
        {CUISINES.map((c) => (
          <button
            key={c.id}
            role="tab"
            type="button"
            aria-selected={cuisine === c.id}
            onClick={() => setCuisine(c.id)}
            className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold ${
              cuisine === c.id ? "border-leaf bg-leaf text-white" : "border-line bg-card text-ink hover:border-leaf"
            }`}
          >
            {c.short}
          </button>
        ))}
      </div>

      <section className="card mt-4 p-4" aria-labelledby="swap-heading">
        <h2 id="swap-heading" className="font-semibold text-ink">{CUISINES.find((c) => c.id === cuisine)?.label}: one easy swap</h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Order title="Usual order" ids={guide.usual} tone="usual" />
          <Order title="Lighter order" ids={guide.lighter} tone="lighter" />
        </div>
        <p className="mt-3 text-sm text-ink">
          <strong className="text-leaf">Saves about {saving.toLocaleString()} kcal.</strong> {guide.swap}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {(["usual", "lighter"] as const).map((k) => {
            const done = added[`${cuisine}|${k}`];
            return (
              <button
                key={k}
                type="button"
                className={`${k === "lighter" ? "btn" : "btn-quiet"} px-2`}
                disabled={done}
                onClick={() => logOrder(guide[k], k)}
              >
                {done ? "Added" : k === "lighter" ? "Add lighter" : "Add usual"}
              </button>
            );
          })}
        </div>
      </section>

      <section className="mt-6" aria-labelledby="tips-heading">
        <h2 id="tips-heading" className="text-sm font-semibold uppercase tracking-wide text-muted">Tips</h2>
        <ul className="card mt-2 list-disc space-y-2 py-4 pl-9 pr-4 text-ink marker:text-leaf">
          {guide.tips.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>

      <section className="mt-6" aria-labelledby="dishes-heading">
        <div className="flex items-end justify-between gap-3">
          <h2 id="dishes-heading" className="text-sm font-semibold uppercase tracking-wide text-muted">Dishes</h2>
          <label className="flex items-center gap-2 text-sm text-muted">
            Add to
            <select className="field min-h-9 w-auto py-1" value={meal} onChange={(e) => setMeal(e.target.value as Meal)}>
              {MEALS.map((m) => (
                <option key={m.id} value={m.id}>{m.label}</option>
              ))}
            </select>
          </label>
        </div>
        <ul className="card mt-2 px-4">
          {dishes.map((d) => {
            const full = added[`dish|${d.id}`];
            const half = added[`half|${d.id}`];
            return (
              <li key={d.id} className="border-b border-line py-3 last:border-0">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-ink">{d.name}</p>
                    <p className="text-sm text-muted">
                      {d.portion} · Protein {d.protein} g
                    </p>
                    <p className="mt-0.5 text-xs text-muted" title="McCance and Widdowson's Composition of Foods (CoFID 2021), the UK's official food tables">
                      UK food tables {d.code}
                      {d.note ? ` · ${d.note}` : ""}
                    </p>
                  </div>
                  <span className="tabular-nums text-ink">{d.calories} kcal</span>
                </div>
                <div className="mt-1 flex gap-4">
                  <button
                    type="button"
                    className={`min-h-9 text-sm font-semibold ${full ? "text-muted" : "text-leaf hover:underline"}`}
                    disabled={full}
                    onClick={() => log([{ d }], `dish|${d.id}`)}
                  >
                    {full ? "Added" : "Add"}
                  </button>
                  <button
                    type="button"
                    className={`min-h-9 text-sm font-semibold ${half ? "text-muted" : "text-leaf hover:underline"}`}
                    disabled={half}
                    onClick={() => log([{ d, half: true }], `half|${d.id}`)}
                  >
                    {half ? "Half added" : `Shared it: add half (${Math.round(d.calories / 2)} kcal)`}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="card mt-6 p-4 text-sm text-ink" aria-labelledby="portions-heading">
        <h2 id="portions-heading" className="font-semibold">About these figures</h2>
        <p className="mt-2">
          Each figure comes from the UK&apos;s official food tables, using takeaway and restaurant samples where the tables
          have them, scaled to the portion shown. Your own portion, recipe and the amount of oil can make a big difference,
          so treat these as a good guide, not an exact count. You can change any entry in your journal after adding it.
        </p>
        <p className="mt-2">
          Main meals at large UK restaurant chains average about 1,000 calories at sit-down restaurants and about 750 at
          fast-food chains, and fewer than 1 in 10 are 600 calories or less.<sup>2</sup> In England, cafés, restaurants and
          takeaways with 250 or more employees must show calories on their menus, so check the menu when you can.<sup>3</sup>
        </p>
        <SourcesLink anchor="food" />
      </section>

      <section className="mt-6" aria-labelledby="sources-heading">
        <h2 id="sources-heading" className="text-sm font-semibold uppercase tracking-wide text-muted">Sources</h2>
        <ol className="mt-2 list-decimal space-y-2 pl-6 text-sm text-muted">
          {SOURCES.map((s) => (
            <li key={s.href}>
              {s.text}{" "}
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-leaf underline-offset-4 hover:underline">
                Link
              </a>
            </li>
          ))}
        </ol>
      </section>

      <p className="mt-6 text-sm text-muted">
        This guide is general information, not medical advice. One meal out does not undo your progress: log it and go back
        to your usual routine at the next meal.
      </p>
    </>
  );
}
