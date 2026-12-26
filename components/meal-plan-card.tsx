"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useJournal } from "@/lib/journal";
import { isBreastfeeding, isPregnant, maternityDay, stageFor } from "@/lib/maternity";
import { loadChoice, loadMaternityChoice, loadPlanKind, loadSwaps, maternityPlanId, swapsFor } from "@/lib/plan-choice";
import { nearestBand, planDay, total, type PlanMeal } from "@/lib/plans";

const LABELS: Record<string, string> = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner" };

/**
 * Today's meals from the member's meal plan, so the plans are one tap from Today.
 * Pregnant and breastfeeding members see their own plan, for their stage.
 */
export default function MealPlanCard({ date }: { date: string }) {
  const { profile, target } = useJournal();
  const [meals, setMeals] = useState<PlanMeal[] | null>(null);
  const mum = isPregnant(profile) || isBreastfeeding(profile);

  useEffect(() => {
    if (!profile) return;
    const day = (new Date(`${date}T12:00:00`).getDay() + 6) % 7;
    const swaps = loadSwaps();
    if (mum || loadPlanKind() === "maternity") {
      const m = { cuisine: "western" as const, diet: "any" as const, stage: stageFor(profile), milk: "semi" as const, ...loadMaternityChoice() };
      if (mum) m.stage = stageFor(profile);
      // The choice lives in this device's storage, so it can only be read after mounting.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMeals(maternityDay(m.cuisine, m.diet, m.stage, day, swapsFor(swaps, maternityPlanId(m.cuisine, m.diet), day), m.milk));
    } else {
      const c = loadChoice();
      const diet = c.diet ?? "any";
       
      setMeals(planDay(diet, c.band ?? nearestBand(target), day, swapsFor(swaps, diet, day)));
    }
  }, [profile, target, date, mum]);

  if (!profile || !meals) return null;
  const mains = meals.filter((m) => m.meal !== "snack");
  const title = isPregnant(profile)
    ? "Your pregnancy meal plan"
    : isBreastfeeding(profile)
      ? "Your breastfeeding meal plan"
      : "Today's meal plan";

  return (
    <section className="card mt-4 px-5 py-4" aria-label={title}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-semibold text-ink">{title}</h2>
        <span className="text-sm tabular-nums text-muted">{total(meals).toLocaleString()} kcal</span>
      </div>
      {mum ? (
        <p className="mt-1 text-sm text-muted">Healthy meals for you and your baby, Western or Indian, with NHS advice.</p>
      ) : null}
      <ul className="mt-3 space-y-1.5 text-sm">
        {mains.map((m) => (
          <li key={m.meal} className="flex gap-3">
            <span className="w-20 shrink-0 text-muted">{LABELS[m.meal] ?? m.meal}</span>
            <span className="text-ink">{m.items.map((i) => i.name).join(", ")}</span>
          </li>
        ))}
      </ul>
      <Link href="/journal/plans" className="btn mt-4 w-full">
        {mum ? "Open my meal plan" : "See the full plan"}
      </Link>
    </section>
  );
}
