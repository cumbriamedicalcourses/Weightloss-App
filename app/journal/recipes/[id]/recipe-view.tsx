"use client";

import Link from "next/link";
import { useState } from "react";
import SourcesLink from "@/components/sources-link";
import { dayKey } from "@/lib/dates";
import { mealNow } from "@/lib/eating-out";
import { useJournal } from "@/lib/journal";
import { isPregnant } from "@/lib/maternity";
import { DIET_LABEL, getRecipe, servingFor } from "@/lib/recipes";
import { MAX_SAVED_MEALS } from "@/lib/saved-meals";
import { store } from "@/lib/store";
import type { Meal, SavedMeal } from "@/lib/types";

const MEALS: { id: Meal; label: string }[] = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "snack", label: "Snack" },
];

const MEAL_WORD: Record<Meal, string> = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snack: "Snack" };

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const NHS_FOODS = "https://www.nhs.uk/pregnancy/keeping-well/foods-to-avoid/";

export default function RecipeView({ id }: { id: string }) {
  const r = getRecipe(id)!;
  const { user, profile } = useJournal();
  const maternity = Boolean(profile?.maternity);
  const [bigger, setBigger] = useState<boolean | null>(null);
  const [meal, setMeal] = useState<Meal>(() => mealNow());
  const [added, setAdded] = useState(false);
  const [saved, setSaved] = useState("");

  if (!profile) return null;

  const both = Boolean(r.standard && r.larger);
  const useLarger = both ? bigger ?? maternity : !r.standard;
  const s = useLarger ? r.larger! : servingFor(r, false);
  const ingredients = s.portion.split(/,\s+/);
  const savedMeals = profile.savedMeals ?? [];
  const alreadySaved = savedMeals.some((m) => m.name.toLowerCase() === r.name.toLowerCase());

  function add() {
    void store.addEntry(user.uid, {
      date: dayKey(),
      kind: "food",
      meal,
      name: s.name,
      portion: s.portion,
      calories: s.calories,
      protein: s.protein,
      carbs: s.carbs,
      fat: s.fat,
      source: "plan",
      origin: "plan",
    });
    setAdded(true);
  }

  function save() {
    if (savedMeals.length >= MAX_SAVED_MEALS) {
      setSaved(`You can keep up to ${MAX_SAVED_MEALS} saved meals. Delete one you no longer use first.`);
      return;
    }
    const entry: SavedMeal = {
      id: newId(),
      name: r.name,
      servings: 1,
      items: [{ name: s.name, portion: s.portion, calories: s.calories, protein: s.protein, carbs: s.carbs, fat: s.fat, origin: "plan" }],
    };
    void store.setSavedMeals(user.uid, [entry, ...savedMeals]);
    setSaved("Saved. You will find it under Saved meals when you add food.");
  }

  return (
    <>
      <Link href="/journal/recipes" className="text-sm font-semibold text-leaf">‹ Recipes</Link>
      <h1 className="mt-2 font-display text-2xl text-ink">{r.name}</h1>
      <p className="mt-1 text-sm text-muted">
        {MEAL_WORD[r.meal]} · {DIET_LABEL[r.diet]} · About {r.minutes} minutes
        {r.cuisine === "indian" ? " · Indian" : ""}
      </p>

      {both ? (
        <div className="mt-4 grid grid-cols-2 gap-2" role="group" aria-label="Serving size">
          {[false, true].map((big) => (
            <button
              key={String(big)}
              type="button"
              aria-pressed={useLarger === big}
              onClick={() => setBigger(big)}
              className={`min-h-11 rounded-xl border px-3 text-sm font-semibold ${
                useLarger === big ? "border-leaf bg-leaf text-white" : "border-line bg-card text-ink hover:border-leaf"
              }`}
            >
              {big ? "Pregnancy and breastfeeding" : "Weight loss"}
            </button>
          ))}
        </div>
      ) : null}

      <section className="card mt-4 p-4" aria-label="Nutrition for one serving">
        <p className="font-display text-3xl tabular-nums text-ink">
          {s.calories} <span className="font-sans text-base text-muted">kcal a serving</span>
        </p>
        <p className="mt-1 text-sm tabular-nums text-muted">
          Protein {s.protein} g · Carbs {s.carbs} g · Fat {s.fat} g
        </p>
        {useLarger && !both ? (
          <p className="mt-2 text-sm text-ink">
            This is the serving from our pregnancy and breastfeeding plans, so it is a fuller meal. For a lighter meal, have
            less rice or one chapati instead of two, and add more salad or vegetables.
          </p>
        ) : null}
        <SourcesLink anchor="food" className="mt-2" />
      </section>

      <section className="mt-5" aria-labelledby="ingredients-heading">
        <h2 id="ingredients-heading" className="text-sm font-semibold uppercase tracking-wide text-muted">For one serving</h2>
        <ul className="card mt-2 list-disc space-y-1.5 py-4 pl-9 pr-4 text-ink marker:text-leaf">
          {ingredients.map((i) => (
            <li key={i}>{i.charAt(0).toUpperCase() + i.slice(1)}</li>
          ))}
        </ul>
      </section>

      <section className="mt-5" aria-labelledby="method-heading">
        <h2 id="method-heading" className="text-sm font-semibold uppercase tracking-wide text-muted">Method</h2>
        <ol className="card mt-2 space-y-3 p-4 text-ink">
          {r.steps.map((step, n) => (
            <li key={step} className="flex gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-leaf-soft text-sm font-semibold text-leaf">{n + 1}</span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {!r.pregnancyOk ? (
        <p className="mt-5 rounded-xl bg-clay-soft px-3.5 py-3 text-sm text-clay">
          <strong>Not suitable in pregnancy as written.</strong> {r.pregnancyWhy}{" "}
          <a href={NHS_FOODS} target="_blank" rel="noopener noreferrer" className="font-semibold underline-offset-4 hover:underline">
            NHS advice
          </a>
        </p>
      ) : isPregnant(profile) && r.pregnancyTips.length ? (
        <section className="mt-5 rounded-xl bg-leaf-soft px-3.5 py-3 text-sm text-ink" aria-label="In pregnancy">
          <p className="font-semibold">In pregnancy</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {r.pregnancyTips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className="mt-1.5 text-muted">
            Source:{" "}
            <a href={NHS_FOODS} target="_blank" rel="noopener noreferrer" className="font-semibold text-leaf underline-offset-4 hover:underline">
              NHS, foods to avoid in pregnancy
            </a>
          </p>
        </section>
      ) : null}

      <section className="card mt-5 p-4" aria-label="Add this recipe">
        <label className="flex items-center justify-between gap-3 text-sm text-ink">
          Add one serving to
          <select className="field min-h-10 w-auto py-1" value={meal} onChange={(e) => setMeal(e.target.value as Meal)}>
            {MEALS.map((m) => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>
        </label>
        <button type="button" className="btn mt-3 w-full" disabled={added} onClick={add}>
          {added ? "Added to today’s journal" : `I ate this (${s.calories} kcal)`}
        </button>
        <button type="button" className="btn-quiet mt-2 w-full" disabled={alreadySaved || Boolean(saved)} onClick={save}>
          {alreadySaved ? "In your saved meals" : "Save to my meals"}
        </button>
        {saved ? <p className="mt-2 text-sm text-muted" role="status">{saved}</p> : null}
      </section>

      <p className="mt-6 text-sm text-muted">
        Figures are worked out from the UK food tables (CoFID 2021) for the amounts above. Your own ingredients and portions
        may differ, and you can change the entry in your journal after adding it. General guidance, not medical advice.
      </p>
    </>
  );
}
