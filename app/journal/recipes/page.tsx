"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { useJournal } from "@/lib/journal";
import { isPregnant } from "@/lib/maternity";
import {
  DIET_LABEL,
  HIGH_PROTEIN_G,
  MEAL_FILTERS,
  QUICK_MINUTES,
  RECIPES,
  filterRecipes,
  servingFor,
  type RecipeFilter,
} from "@/lib/recipes";

type Toggle = Exclude<keyof RecipeFilter, "text" | "meal">;

const TOGGLES: { id: Toggle; label: string }[] = [
  { id: "vegetarian", label: "Vegetarian" },
  { id: "vegan", label: "Vegan" },
  { id: "indian", label: "Indian" },
  { id: "highProtein", label: `High protein (${HIGH_PROTEIN_G} g+)` },
  { id: "under400", label: "Under 400 kcal" },
  { id: "quick", label: `${QUICK_MINUTES} minutes or less` },
  { id: "pregnancy", label: "Suits pregnancy" },
];

const chip = (on: boolean) =>
  `min-h-10 shrink-0 rounded-full border px-3.5 text-sm font-semibold ${
    on ? "border-leaf bg-leaf text-white" : "border-line bg-card text-ink hover:border-leaf"
  }`;

export default function RecipesPage() {
  const { profile } = useJournal();
  const maternity = Boolean(profile?.maternity);
  const [filter, setFilter] = useState<RecipeFilter>(() => ({
    text: "",
    meal: "all",
    vegetarian: false,
    vegan: false,
    indian: false,
    highProtein: false,
    under400: false,
    quick: false,
    pregnancy: false,
  }));
  // Members who are pregnant see only the dishes that suit pregnancy, unless they switch it off.
  const [pregnancy, setPregnancy] = useState<boolean | null>(null);
  const pregnant = isPregnant(profile);
  const active = useMemo(() => ({ ...filter, pregnancy: pregnancy ?? pregnant }), [filter, pregnancy, pregnant]);
  const found = useMemo(() => filterRecipes(active, maternity), [active, maternity]);

  if (!profile) return null;

  const set = (next: Partial<RecipeFilter>) => {
    if (next.pregnancy !== undefined) setPregnancy(next.pregnancy);
    setFilter((f) => ({ ...f, ...next }));
  };
  const anyOn = active.text || active.meal !== "all" || TOGGLES.some((t) => active[t.id]);

  return (
    <>
      <Link href="/journal/plans" className="text-sm font-semibold text-leaf">‹ Food</Link>
      <h1 className="mt-2 font-display text-2xl text-ink">Recipes</h1>
      <p className="mt-1 text-muted">
        {RECIPES.length} recipes from our meal plans, with the calories worked out for you. Your own recipes are in{" "}
        <strong className="font-semibold text-ink">Saved meals</strong> when you add food.
      </p>

      <label className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-card px-3 focus-within:border-leaf">
        <Icon name="search" className="size-5 text-muted" />
        <span className="sr-only">Search recipes</span>
        <input
          type="search"
          className="min-h-12 w-full bg-transparent text-ink outline-none placeholder:text-muted"
          placeholder="Try chicken, dal or porridge"
          value={filter.text}
          onChange={(e) => set({ text: e.target.value })}
        />
      </label>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Meal">
        {MEAL_FILTERS.map((m) => (
          <button key={m.id} type="button" aria-pressed={filter.meal === m.id} className={chip(filter.meal === m.id)} onClick={() => set({ meal: m.id })}>
            {m.label}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Filters">
        {TOGGLES.map((t) => (
          <button key={t.id} type="button" aria-pressed={active[t.id]} className={chip(active[t.id])} onClick={() => set({ [t.id]: !active[t.id] })}>
            {t.label}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-muted" aria-live="polite">
        {found.length === RECIPES.length ? `All ${found.length} recipes` : `${found.length} of ${RECIPES.length} recipes`}
        {anyOn ? (
          <>
            {" · "}
            <button
              type="button"
              className="font-semibold text-leaf hover:underline"
              onClick={() => {
                setPregnancy(false);
                setFilter({ text: "", meal: "all", vegetarian: false, vegan: false, indian: false, highProtein: false, under400: false, quick: false, pregnancy: false });
              }}
            >
              Clear filters
            </button>
          </>
        ) : null}
      </p>

      {found.length ? (
        <ul className="card mt-2">
          {found.map((r) => {
            const s = servingFor(r, maternity);
            return (
              <li key={r.id} className="border-b border-line last:border-0">
                <Link href={`/journal/recipes/${r.id}`} className="flex items-center gap-3 px-4 py-3 transition hover:bg-leaf-soft">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-leaf-soft text-leaf">
                    <Icon name={r.meal} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">{r.name}</span>
                    <span className="block text-sm text-muted">
                      {r.minutes} min · {DIET_LABEL[r.diet]} · Protein {s.protein} g
                      {!r.pregnancyOk && maternity ? " · Not for pregnancy as written" : ""}
                    </span>
                  </span>
                  <span className="text-right tabular-nums text-ink">
                    {s.calories}
                    <span className="block text-xs text-muted">kcal</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="card mt-2 p-4 text-ink">No recipes match. Try fewer filters or another word.</p>
      )}

      <p className="mt-6 text-sm text-muted">
        Calorie and nutrition figures are worked out from the UK food tables (CoFID 2021) for the amounts in each recipe.
        They are estimates and general guidance, not medical advice.
      </p>
    </>
  );
}
