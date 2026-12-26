"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useState, type FormEvent, type ReactNode } from "react";
import AddDrink from "@/components/add-drink";
import AddExercise from "@/components/add-exercise";
import AddFood from "@/components/add-food";
import { Icon, type IconName } from "@/components/icons";
import Sheet from "@/components/sheet";
import { WeightInput } from "@/components/weight-input";
import { UNIT_NAME } from "@/lib/calc";
import { dayKey } from "@/lib/dates";
import { WATER_GOAL } from "@/lib/drinks";
import { useJournal } from "@/lib/journal";
import { parseSteps, stepGoalOf } from "@/lib/steps";
import { store } from "@/lib/store";
import { useMembership } from "@/lib/use-membership";

type Open = "menu" | "food" | "drink" | "exercise" | "weight" | "steps" | null;

const QuickAddContext = createContext<(() => void) | null>(null);

/** Opens the "What would you like to add?" sheet, or null outside the journal. */
export function useQuickAdd() {
  return useContext(QuickAddContext);
}

function Tile({ icon, label, detail, onClick, href, onNavigate }: {
  icon: IconName;
  label: string;
  detail?: string;
  onClick?: () => void;
  href?: string;
  onNavigate?: () => void;
}) {
  const cls =
    "flex min-h-24 flex-col items-center justify-center gap-1.5 rounded-2xl border border-line bg-card px-2 py-3 text-center transition hover:border-leaf hover:bg-leaf-soft";
  const inner = (
    <>
      <span className="flex size-10 items-center justify-center rounded-xl bg-leaf-soft text-leaf">
        <Icon name={icon} className="size-[22px]" />
      </span>
      <span className="text-sm font-semibold leading-tight text-ink">{label}</span>
      {detail ? <span className="text-xs leading-tight text-muted">{detail}</span> : null}
    </>
  );
  return href ? (
    <Link href={href} className={cls} onClick={onNavigate}>{inner}</Link>
  ) : (
    <button type="button" className={cls} onClick={onClick}>{inner}</button>
  );
}

function WeightForm({ onDone }: { onDone: () => void }) {
  const { user, profile } = useJournal();
  const [kg, setKg] = useState<number | null>(null);
  const [error, setError] = useState("");
  if (!profile) return null;
  const unit = profile.weightUnit;

  function submit(e: FormEvent) {
    e.preventDefault();
    const v = kg ?? 0;
    if (!(v >= 35 && v <= 350)) {
      setError(`Enter your weight in ${UNIT_NAME[unit]}.`);
      return;
    }
    void store.setWeight(user.uid, { date: dayKey(), kg: Math.round(v * 100) / 100 });
    onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <WeightInput id="quick-weight" label="Today's weight" unit={unit} kg={null} onChange={setKg} />
      {error ? <p className="text-sm text-clay" role="alert">{error}</p> : null}
      <button className="btn w-full" disabled={kg === null}>Save weight</button>
      <p className="text-sm text-muted">
        Your weight chart is on the{" "}
        <Link href="/journal/progress" className="font-semibold text-leaf underline-offset-4 hover:underline" onClick={onDone}>
          Progress
        </Link>{" "}
        page.
      </p>
    </form>
  );
}

function StepsForm({ onDone }: { onDone: () => void }) {
  const { user, profile } = useJournal();
  const today = dayKey();
  const current = profile?.steps?.[today];
  const [value, setValue] = useState(typeof current === "number" ? String(current) : "");
  const [error, setError] = useState("");
  if (!profile) return null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const n = parseSteps(value);
    if (n === null) {
      setError("Enter your steps as a whole number, such as 6500.");
      return;
    }
    await store.setSteps(user.uid, today, n);
    onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="label" htmlFor="quick-steps">Steps today (goal {stepGoalOf(profile).toLocaleString()})</label>
        <input
          id="quick-steps"
          className="field"
          inputMode="numeric"
          placeholder="6500"
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </div>
      {error ? <p className="text-sm text-clay" role="alert">{error}</p> : null}
      <button className="btn w-full" disabled={!value.trim()}>Save steps</button>
    </form>
  );
}

/** The "+" in the bottom menu: one place to add anything to the journal, from any page. */
export function QuickAddProvider({ children }: { children: ReactNode }) {
  const { user, profile } = useJournal();
  const { view } = useMembership();
  // The "+" on the public Learn pages links here with ?add=1. The journal only
  // renders in the browser, so reading the address here is safe.
  const [open, setOpen] = useState<Open>(() =>
    new URLSearchParams(window.location.search).get("add") === "1" ? "menu" : null,
  );
  const [note, setNote] = useState("");
  const today = dayKey();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("add") === "1") {
      params.delete("add");
      const rest = params.toString();
      history.replaceState(null, "", window.location.pathname + (rest ? `?${rest}` : "") + window.location.hash);
    }
  }, []);

  const close = () => {
    setOpen(null);
    setNote("");
  };
  const show = () => {
    setNote("");
    setOpen("menu");
  };

  const water = profile?.water?.[today] ?? 0;
  const steps = profile?.steps?.[today];

  return (
    <QuickAddContext.Provider value={profile && view?.access ? show : null}>
      {children}
      {open === "menu" && profile && view?.access ? (
        <Sheet title="Add to your journal" onClose={close}>
          <div className="grid grid-cols-3 gap-2">
            <Tile icon="lunch" label="Food" onClick={() => setOpen("food")} />
            <Tile icon="exercise" label="Exercise" onClick={() => setOpen("exercise")} />
            <Tile
              icon="water"
              label="Glass of water"
              detail={`${water} of ${WATER_GOAL} today`}
              onClick={() => {
                const n = Math.min(20, water + 1);
                void store.setWater(user.uid, today, n);
                setNote(`Added a glass of water. That's ${n} of ${WATER_GOAL} today.`);
              }}
            />
            <Tile icon="scale" label="Weight" onClick={() => setOpen("weight")} />
            <Tile
              icon="steps"
              label="Steps"
              detail={typeof steps === "number" ? `${steps.toLocaleString()} today` : undefined}
              onClick={() => setOpen("steps")}
            />
            <Tile icon="glass" label="Alcoholic drink" onClick={() => setOpen("drink")} />
            <Tile icon="clock" label="Fasting" href="/journal/progress#records" onNavigate={close} />
            <Tile icon="ruler" label="Measurements" href="/journal/progress#body" onNavigate={close} />
            <Tile icon="camera" label="Progress photo" href="/journal/progress#body" onNavigate={close} />
            {profile.glp1?.medicine ? (
              <Tile icon="syringe" label="Injection" href="/journal/injections" onNavigate={close} />
            ) : null}
          </div>
          {note ? (
            <p className="mt-4 rounded-xl bg-leaf-soft px-3.5 py-2.5 text-sm text-ink" role="status">{note}</p>
          ) : null}
        </Sheet>
      ) : null}
      {open === "food" ? <AddFood date={today} onClose={close} /> : null}
      {open === "exercise" ? <AddExercise date={today} onClose={close} /> : null}
      {open === "drink" ? <AddDrink uid={user.uid} date={today} onClose={close} /> : null}
      {open === "weight" ? (
        <Sheet title="Add today's weight" onClose={close}>
          <WeightForm onDone={close} />
        </Sheet>
      ) : null}
      {open === "steps" ? (
        <Sheet title="Add today's steps" onClose={close}>
          <StepsForm onDone={close} />
        </Sheet>
      ) : null}
    </QuickAddContext.Provider>
  );
}
