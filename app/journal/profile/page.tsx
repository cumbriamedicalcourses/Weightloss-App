"use client";

import { deleteAllPhotos } from "@/lib/photos";
import { remindersOf } from "@/lib/reminders";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/lib/auth";
import { useNativeApp } from "@/lib/native";
import { WeightInput } from "@/components/weight-input";
import { useHashTab } from "@/lib/use-hash-tab";
import {
  HEALTHY_BMI,
  MAX_PACE_KG,
  UNIT_NAME,
  bmi,
  dailyTarget,
  deficitForPace,
  formatWeight,
  goalSuggestions,
  healthyRange,
  maintenance,
  paceForDate,
  safeFloor,
} from "@/lib/calc";
import { addDays, dayKey, parseDay } from "@/lib/dates";
import { LEVELS } from "@/lib/exercise-plan";
import { useJournal } from "@/lib/journal";
import { store } from "@/lib/store";
import { BREASTFEEDING_FLOOR, BREASTFEEDING_MAX_PACE, BREASTFEEDING_WAIT_DAYS } from "@/lib/maternity";
import type { ExerciseLevel, Maternity, Profile, Sex, WeightUnit } from "@/lib/types";

const PACES = [
  { kg: 0.25, label: "Gentle", detail: "about ¼ kg (½ lb) a week" },
  { kg: 0.5, label: "Steady", detail: "about ½ kg (1 lb) a week" },
  { kg: 0.75, label: "Faster", detail: "about ¾ kg (1½ lb) a week" },
];

const PARTS = ["details", "settings"] as const;

export default function ProfilePage() {
  const { user, profile, currentKg, weights } = useJournal();
  const auth = useAuth();
  const router = useRouter();
  const isNew = !profile;
  const native = useNativeApp();
  const [part, setPart] = useHashTab(PARTS, "details");
  const showDetails = isNew || part === "details";
  const showSettings = isNew || part === "settings";
  const year = new Date().getFullYear();

  const [unit, setUnit] = useState<WeightUnit>(profile?.weightUnit ?? "kg");
  const [name, setName] = useState(profile?.name ?? user.name ?? "");
  const [sex, setSex] = useState<Sex>(profile?.sex ?? "female");
  const [birthYear, setBirthYear] = useState(profile ? String(profile.birthYear) : "");
  const [height, setHeight] = useState(profile ? String(profile.heightCm) : "");
  const [weightKg, setWeightKg] = useState<number | null>(profile ? currentKg : null);
  const [goalKg, setGoalKg] = useState<number | null>(profile ? profile.goalWeightKg : null);
  const [activeJob, setActiveJob] = useState(profile?.activeJob ?? false);
  const [pace, setPace] = useState(profile?.pacePerWeekKg ?? 0.5);
  const [exercise, setExercise] = useState<ExerciseLevel>(profile?.exerciseLevel ?? "none");
  const [reminders, setReminders] = useState(() => remindersOf(profile));
  const [byDate, setByDate] = useState(Boolean(profile?.targetDate));
  const [targetDate, setTargetDate] = useState(profile?.targetDate ?? "");
  const [goalKey, setGoalKey] = useState(0);
  const [custom, setCustom] = useState(profile?.customTarget ? String(profile.customTarget) : "");
  const [maternity, setMaternity] = useState<Maternity | null>(profile?.maternity ?? null);
  const [dueDate, setDueDate] = useState(profile?.dueDate ?? "");
  const [babyBorn, setBabyBorn] = useState(profile?.babyBorn ?? "");
  const mum = sex === "female" ? maternity : null;
  const pregnant = mum === "pregnant";
  const nursing = mum === "breastfeeding";
  // No goal date while pregnant or breastfeeding: the pace is fixed or gentle.
  const usesDate = byDate && !mum;
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const today = dayKey();
  const daysLeft = targetDate ? Math.round((parseDay(targetDate).getTime() - parseDay(today).getTime()) / 86_400_000) : 0;
  const datePace = weightKg && goalKg ? paceForDate(weightKg, goalKg, daysLeft) : null;
  // The pace the plan will use: the chosen one, or what the chosen date needs.
  const plannedPace = usesDate ? (datePace !== null && datePace > 0 && datePace <= MAX_PACE_KG ? Math.round(datePace * 100) / 100 : 0) : nursing ? Math.min(pace, BREASTFEEDING_MAX_PACE) : pace;
  const earliest = weightKg && goalKg && weightKg > goalKg ? addDays(today, Math.ceil(((weightKg - goalKg) / MAX_PACE_KG) * 7)) : null;
  const longDate = (d: string) => parseDay(d).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });

  const draft: Profile | null = (() => {
    const by = Number(birthYear);
    const h = Number(height);
    const w = weightKg ?? 0;
    const g = goalKg ?? 0;
    if (!(by > 1900 && by <= year) || !(h > 0) || !(w > 0) || !(g > 0)) return null;
    return {
      name: name.trim(),
      sex,
      birthYear: by,
      heightCm: h,
      startWeightKg: profile?.startWeightKg ?? w,
      goalWeightKg: g,
      activeJob,
      // Saving the profile also answers the note about the new way targets are worked out.
      targetNoticeSeen: true,
      pacePerWeekKg: plannedPace,
      targetDate: usesDate && targetDate ? targetDate : null,
      exerciseLevel: exercise,
      exerciseLevelSince: exercise === profile?.exerciseLevel ? profile?.exerciseLevelSince : today,
      exerciseVersion: profile?.exerciseVersion,
      dumbbells: profile?.dumbbells,
      // The server keeps its own note of the last email on the same field, so only the choices are saved.
      reminders: { log: reminders.log, weigh: reminders.weigh, email: reminders.email && (reminders.log || reminders.weigh) },
      weightUnit: unit,
      customTarget: custom && !pregnant ? Number(custom) : null,
      maternity: mum,
      dueDate: pregnant && dueDate ? dueDate : null,
      babyBorn: nursing && babyBorn ? babyBorn : null,
    };
  })();
  const draftKg = weightKg ?? 0;
  const suggested = draft ? dailyTarget({ ...draft, customTarget: null }, draftKg, year) : null;
  const atFloor = draft && !mum && suggested === safeFloor(draft.sex) && maintenance(draft, draftKg, year) - deficitForPace(plannedPace) < suggested;
  const range = Number(height) >= 120 && Number(height) <= 230 ? healthyRange(Number(height)) : null;
  const ideas = range && weightKg ? goalSuggestions(weightKg, Number(height)) : [];

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSaved(false);
    if (!draft) {
      setError("Fill in your year of birth, height, weight and goal weight to continue.");
      return;
    }
    const age = year - draft.birthYear;
    if (age < 18) {
      setError("This journal is for adults aged 18 and over.");
      return;
    }
    if (draft.heightCm < 120 || draft.heightCm > 230) {
      setError("Enter your height in centimetres, between 120 and 230.");
      return;
    }
    if (draftKg < 35 || draftKg > 350) {
      setError(`Check your current weight. It should be in ${UNIT_NAME[unit]}.`);
      return;
    }
    if (bmi(draft.goalWeightKg, draft.heightCm) < HEALTHY_BMI.min) {
      setError(`That goal is below a healthy weight for your height. Choose ${formatWeight(healthyRange(draft.heightCm).minKg, unit)} or more.`);
      return;
    }
    if (nursing && (!babyBorn || babyBorn > today)) {
      setError("Enter your baby's date of birth, so the journal knows when gentle weight loss can start.");
      return;
    }
    if (pregnant && dueDate && (dueDate < today || dueDate > addDays(today, 300))) {
      setError("Check your due date. It should be within the next 10 months.");
      return;
    }
    if (usesDate && draft.goalWeightKg < draftKg) {
      if (!targetDate || daysLeft <= 0) {
        setError("Choose a target date in the future.");
        return;
      }
      if (datePace !== null && datePace > MAX_PACE_KG) {
        setError(`That date needs more than ${MAX_PACE_KG} kg a week, which is faster than is safe to plan for. Choose ${earliest ? longDate(earliest) : "a later date"} or later.`);
        return;
      }
    }
    if (draft.customTarget && draft.customTarget < 1000) {
      setError("A daily target below 1,000 kcal isn't safe without medical supervision. Choose a higher number.");
      return;
    }
    await store.saveProfile(user.uid, draft);
    // Record a weigh-in when the weight is new or has changed.
    if (isNew || Math.abs(draftKg - currentKg) > 0.05 || !weights.length) {
      await store.setWeight(user.uid, { date: today, kg: Math.round(draftKg * 100) / 100 });
    }
    if (isNew) router.replace("/journal");
    else setSaved(true);
  }

  const [confirming, setConfirming] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [dataBusy, setDataBusy] = useState(false);
  const [dataError, setDataError] = useState("");

  async function download() {
    setDataError("");
    setDataBusy(true);
    try {
      const data = await store.exportAll(user.uid);
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `my-weight-loss-journal-${dayKey()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setDataError("Your data couldn't be gathered. Check your connection and try again.");
    } finally {
      setDataBusy(false);
    }
  }

  async function deleteEverything() {
    setDataError("");
    if (!auth.signedInRecently()) {
      setDataError("For your security, sign out, sign in again, and then delete your account within a few minutes.");
      return;
    }
    setDataBusy(true);
    try {
      // End any membership first, so nobody is charged for an account that no longer exists.
      const token = await auth.getToken();
      if (token) {
        const res = await fetch("/api/membership/cancel", { method: "POST", headers: { authorization: `Bearer ${token}` } });
        if (!res.ok) throw new Error("Membership not cancelled");
      }
      await store.deleteAll(user.uid);
      await deleteAllPhotos(user.uid).catch(() => {});
      try {
        localStorage.removeItem(`wlj:coach:${user.uid}`);
      } catch {
        // Nothing to remove when the browser blocks storage.
      }
      await auth.deleteAccount();
      router.replace("/");
    } catch {
      setDataError("Something stopped the deletion part way. Sign out, sign in again and press delete once more to finish.");
      setDataBusy(false);
    }
  }

  const toggle = (active: boolean) =>
    `min-h-11 flex-1 rounded-lg text-sm font-semibold ${active ? "bg-leaf text-white" : "text-muted hover:text-ink"}`;

  const unitsField = (
        <fieldset>
          <legend className="label">Weigh in</legend>
          <div className="flex gap-1 rounded-xl border border-line bg-card p-1">
            {(["kg", "st", "lb"] as const).map((u) => (
              <button key={u} type="button" aria-pressed={unit === u} className={toggle(unit === u)} onClick={() => setUnit(u)}>
                {u === "kg" ? "Kilograms" : u === "st" ? "Stones" : "Pounds"}
              </button>
            ))}
          </div>
        </fieldset>
  );

  return (
    <>
      {isNew ? null : (
        <div role="tablist" aria-label="Profile sections" className="mb-5 grid grid-cols-2 gap-1 rounded-2xl border border-line bg-card p-1">
          {PARTS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={part === t}
              className={`min-h-10 rounded-xl text-sm font-semibold transition ${part === t ? "bg-leaf text-white" : "text-muted hover:text-ink"}`}
              onClick={() => setPart(t)}
            >
              {t === "details" ? "My details and target" : "Settings"}
            </button>
          ))}
        </div>
      )}
      <h1 className="font-display text-3xl text-ink">
        {isNew ? "First, a little about you" : part === "settings" ? "Settings" : "My details and target"}
      </h1>
      <p className="mt-2 text-muted">
        {isNew
          ? "These details set your daily calorie target. You can change them at any time."
          : part === "settings"
            ? "Weight units, reminders and your data."
            : "Update your details and the journal recalculates your daily target."}
      </p>

      <form onSubmit={submit} className="mt-6 space-y-5">
        {showSettings && !isNew ? unitsField : null}
        {showDetails ? (
        <>
        <div>
          <label className="label" htmlFor="p-name">First name</label>
          <input id="p-name" className="field" autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <fieldset>
          <legend className="label">Sex</legend>
          <div className="flex gap-1 rounded-xl border border-line bg-card p-1">
            {(["female", "male"] as const).map((s) => (
              <button key={s} type="button" aria-pressed={sex === s} className={toggle(sex === s)} onClick={() => setSex(s)}>
                {s === "female" ? "Female" : "Male"}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-sm text-muted">Used only in the calorie formula.</p>
        </fieldset>

        {sex === "female" ? (
          <fieldset>
            <legend className="label">Are you pregnant or breastfeeding?</legend>
            <div className="flex gap-1 rounded-xl border border-line bg-card p-1">
              {([
                [null, "No"],
                ["pregnant", "Pregnant"],
                ["breastfeeding", "Breastfeeding"],
              ] as const).map(([m, label]) => (
                <button key={label} type="button" aria-pressed={maternity === m} className={toggle(maternity === m)} onClick={() => setMaternity(m)}>
                  {label}
                </button>
              ))}
            </div>
            {pregnant ? (
              <div className="mt-3">
                <label className="label" htmlFor="p-due">Due date (optional)</label>
                <input id="p-due" type="date" className="field" min={today} max={addDays(today, 300)} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                <p className="mt-1.5 text-sm text-muted">
                  Weight loss is not advised in pregnancy, so the journal switches off your weight-loss target and gives
                  you healthy eating plans at about 2,000 kcal a day. With a due date, it adds the extra 200 kcal for the
                  last 3 months by itself.
                </p>
              </div>
            ) : null}
            {nursing ? (
              <div className="mt-3">
                <label className="label" htmlFor="p-born">Your baby&apos;s date of birth</label>
                <input id="p-born" type="date" className="field" max={today} value={babyBorn} onChange={(e) => setBabyBorn(e.target.value)} />
                <p className="mt-1.5 text-sm text-muted">
                  Your target includes about 330 extra kcal for breastfeeding and never goes below{" "}
                  {BREASTFEEDING_FLOOR.toLocaleString()} kcal. Weight loss is planned only from {BREASTFEEDING_WAIT_DAYS / 7} weeks
                  after the birth, after your postnatal check, and at no more than {BREASTFEEDING_MAX_PACE} kg a week.
                </p>
              </div>
            ) : null}
          </fieldset>
        ) : null}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="p-year">Year of birth</label>
            <input id="p-year" className="field" inputMode="numeric" placeholder="1985" value={birthYear} onChange={(e) => setBirthYear(e.target.value.replace(/\D/g, "").slice(0, 4))} />
          </div>
          <div>
            <label className="label" htmlFor="p-height">Height (cm)</label>
            <input id="p-height" className="field" inputMode="decimal" placeholder="165" value={height} onChange={(e) => setHeight(e.target.value)} />
          </div>
        </div>

        {isNew ? unitsField : null}

        <div className={`grid gap-3 ${unit === "st" ? "grid-cols-1" : "grid-cols-2"}`}>
          <WeightInput key={`w-${unit}`} id="p-weight" label="Current weight" unit={unit} kg={weightKg} onChange={setWeightKg} />
          <WeightInput key={`g-${unit}-${goalKey}`} id="p-goal" label="Goal weight" unit={unit} kg={goalKg} onChange={setGoalKg} />
        </div>

        {range ? (
          <div className="rounded-xl bg-leaf-soft px-3.5 py-3" aria-live="polite">
            <p className="text-sm text-ink">
              A healthy weight for your height is {formatWeight(range.minKg, unit)} to {formatWeight(range.maxKg, unit)}.
              {" "}For people of South Asian, Chinese, other Asian, Middle Eastern, Black African or African-Caribbean
              family background, health risks rise at a lower weight, so aim for {formatWeight(23 * (Number(height) / 100) ** 2, unit)} or
              less.
              {ideas.length ? " A first target of 5 to 10% is a good place to start. Tap one to use it:" : ""}
            </p>
            {ideas.length ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {ideas.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    className="min-h-11 rounded-full border border-leaf bg-card px-4 text-sm font-semibold text-leaf hover:bg-leaf hover:text-white"
                    onClick={() => {
                      setGoalKg(s.kg);
                      setGoalKey((k) => k + 1);
                    }}
                  >
                    {s.label}: {formatWeight(s.kg, unit)}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        <fieldset id="p-job">
          <legend className="label">Is your job physically active?</legend>
          <div className="grid grid-cols-2 gap-2">
            {[
              { v: false, label: "No" },
              { v: true, label: "Yes" },
            ].map((o) => (
              <label key={o.label} className={`card flex cursor-pointer items-center gap-3 px-4 py-3 ${activeJob === o.v ? "border-leaf ring-2 ring-leaf/25" : ""}`}>
                <input type="radio" name="active-job" className="size-4 accent-leaf" checked={activeJob === o.v} onChange={() => setActiveJob(o.v)} />
                <span className="font-semibold text-ink">{o.label}</span>
              </label>
            ))}
          </div>
          <p className="mt-1.5 text-sm text-muted">
            Say yes if your work means lifting, carrying or being on your feet most of the day, such as building, care,
            cleaning or warehouse work. Your target starts from a day of mostly sitting, and the steps and exercise you
            record are added to each day&rsquo;s target, so there is no need to count those here.{" "}
            <Link href="/how-we-calculate#target" className="font-semibold text-leaf underline-offset-4 hover:underline">How your target is worked out</Link>
          </p>
        </fieldset>

        {pregnant ? null : (
        <fieldset>
          <legend className="label">Pace</legend>
          <div className="space-y-2">
            {PACES.filter((p) => !nursing || p.kg <= BREASTFEEDING_MAX_PACE).map((p) => (
              <label key={p.kg} className={`card flex cursor-pointer items-center gap-3 px-4 py-3 ${!usesDate && plannedPace === p.kg ? "border-leaf ring-2 ring-leaf/25" : ""}`}>
                <input type="radio" name="pace" className="size-4 accent-leaf" checked={!usesDate && plannedPace === p.kg} onChange={() => {
                  setByDate(false);
                  setPace(p.kg);
                }} />
                <span>
                  <span className="font-semibold text-ink">{p.label}</span>
                  <span className="text-muted">, {p.detail}</span>
                </span>
              </label>
            ))}
            {nursing ? null : (
            <label className={`card flex cursor-pointer items-center gap-3 px-4 py-3 ${byDate ? "border-leaf ring-2 ring-leaf/25" : ""}`}>
              <input type="radio" name="pace" className="size-4 accent-leaf" checked={byDate} onChange={() => setByDate(true)} />
              <span>
                <span className="font-semibold text-ink">By a date</span>
                <span className="text-muted">, I will choose when</span>
              </span>
            </label>
            )}
            {usesDate ? (
              <div>
                <label className="label" htmlFor="p-date">Reach my goal by</label>
                <input id="p-date" type="date" className="field" min={addDays(today, 7)} value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
                <p className="mt-1.5 text-sm text-muted" aria-live="polite">
                  {datePace === null || !targetDate
                    ? "Enter your weights and a date to see the pace it needs."
                    : datePace <= 0
                      ? "You are already at or below this goal."
                      : datePace > MAX_PACE_KG
                        ? `That needs more than ${MAX_PACE_KG} kg a week. The earliest date the journal will plan for is ${earliest ? longDate(earliest) : "later"}.`
                        : `That needs about ${formatWeight(datePace, unit)} a week.`}
                </p>
              </div>
            ) : null}
          </div>
        </fieldset>
        )}

        <fieldset>
          <legend className="label">Exercise plan</legend>
          <div className="space-y-2">
            {LEVELS.map((l) => (
              <label key={l.id} className={`card flex cursor-pointer items-center gap-3 px-4 py-3 ${exercise === l.id ? "border-leaf ring-2 ring-leaf/25" : ""}`}>
                <input type="radio" name="exercise" className="size-4 accent-leaf" checked={exercise === l.id} onChange={() => setExercise(l.id)} />
                <span>
                  <span className="font-semibold text-ink">{l.label}</span>
                  <span className="text-muted">, {l.detail}</span>
                </span>
              </label>
            ))}
          </div>
          <p className="mt-1.5 text-sm text-muted">
            Your planned calorie gap comes from food. Exercise you log is added to that day&rsquo;s food target, counting
            only the extra burn above what your body uses at rest.
          </p>
        </fieldset>

        </>
        ) : null}

        {showSettings ? (
        <fieldset>
          <legend className="label">Reminders</legend>
          <div className="space-y-2">
            <label className="card flex cursor-pointer items-center gap-3 px-4 py-3">
              <input type="checkbox" className="size-4 accent-leaf" checked={reminders.log} onChange={(e) => setReminders({ ...reminders, log: e.target.checked })} />
              <span className="text-ink">Remind me to log my meals</span>
            </label>
            <label className="card flex cursor-pointer items-center gap-3 px-4 py-3">
              <input type="checkbox" className="size-4 accent-leaf" checked={reminders.weigh} onChange={(e) => setReminders({ ...reminders, weigh: e.target.checked })} />
              <span className="text-ink">Remind me to weigh in every week</span>
            </label>
            {user.email ? (
              <label className="card flex cursor-pointer items-center gap-3 px-4 py-3">
                <input
                  type="checkbox"
                  className="size-4 accent-leaf"
                  checked={reminders.email}
                  disabled={!reminders.log && !reminders.weigh}
                  onChange={(e) => setReminders({ ...reminders, email: e.target.checked })}
                />
                <span className="text-ink">
                  Also email them to me <span className="text-muted">({user.email})</span>
                </span>
              </label>
            ) : null}
          </div>
          <p className="mt-1.5 text-sm text-muted">
            Reminders appear at the top of Today when you open your journal. By email you get one a day at most, in the
            evening, and only when there is something to do. Every email has a link to stop them.
          </p>
        </fieldset>
        ) : null}

        {showDetails ? (
        <section className="card p-5" aria-live="polite">
          <p className="text-sm text-muted">{pregnant ? "Daily target while pregnant" : "Suggested daily target"}</p>
          <p className="font-display text-5xl tabular-nums text-leaf">
            {suggested ? suggested.toLocaleString() : "—"}
            <span className="ml-2 text-lg text-muted">kcal</span>
          </p>
          {atFloor ? (
            <p className="mt-2 text-sm text-muted">
              This is the lowest target the journal suggests. Your pace may be a little slower than chosen.
            </p>
          ) : null}
          {pregnant ? null : (
          <div className="mt-4">
            <label className="label" htmlFor="p-custom">Or set your own target (optional)</label>
            <input id="p-custom" className="field" inputMode="numeric" placeholder="Leave empty to use the suggestion" value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, ""))} />
            {nursing ? (
              <p className="mt-1.5 text-sm text-muted">While breastfeeding, a target of your own never goes below {BREASTFEEDING_FLOOR.toLocaleString()} kcal.</p>
            ) : null}
          </div>
          )}
        </section>
        ) : null}

        <div aria-live="polite">
          {error ? <p className="rounded-xl bg-clay-soft px-3.5 py-3 text-sm text-clay">{error}</p> : null}
          {saved ? <p className="rounded-xl bg-leaf-soft px-3.5 py-3 text-sm text-leaf-dark">Saved.</p> : null}
        </div>

        <button className="btn w-full">{isNew ? "Open my journal" : part === "settings" ? "Save settings" : "Save profile"}</button>
      </form>

      {!isNew && part === "settings" ? (
        <Link href="/how-we-calculate" className="card mt-10 flex items-center justify-between gap-3 p-4 transition hover:border-leaf">
          <span>
            <span className="block font-semibold text-ink">Health sources and references</span>
            <span className="block text-sm text-muted">Where every figure and recommendation comes from</span>
          </span>
          <span aria-hidden className="text-xl text-leaf">›</span>
        </Link>
      ) : null}

      {!isNew && part === "settings" ? (
        <Link href="/journal/membership" className="card mt-3 flex items-center justify-between gap-3 p-4 transition hover:border-leaf">
          <span>
            <span className="block font-semibold text-ink">Membership</span>
            <span className="block text-sm text-muted">{native ? "Your membership" : "Your plan, payments and cancelling"}</span>
          </span>
          <span aria-hidden className="text-xl text-leaf">›</span>
        </Link>
      ) : null}

      {!isNew && part === "settings" ? (
        <section className="mt-10 border-t border-line pt-6" aria-label="Your data">
          <h2 className="font-semibold text-ink">Your data</h2>
          <p className="mt-1 text-sm text-muted">
            Your journal belongs to you. You can take a copy or remove it at any time. See the{" "}
            <Link href="/privacy" className="font-semibold text-leaf underline-offset-4 hover:underline">privacy policy</Link>.
          </p>
          <button type="button" className="btn-quiet mt-3 w-full" disabled={dataBusy} onClick={() => void download()}>
            Download my data
          </button>
          {!confirming ? (
            <button
              type="button"
              className="mt-3 min-h-11 w-full text-sm font-semibold text-clay hover:underline"
              onClick={() => setConfirming(true)}
            >
              Delete my account and data
            </button>
          ) : (
            <div className="mt-4 rounded-xl bg-clay-soft p-4">
              <p className="text-sm text-ink">
                This permanently removes your profile, every food and exercise entry, every weigh-in and your sign-in.
                It cannot be undone.
              </p>
              <label className="label mt-3" htmlFor="confirm-delete">Type DELETE to confirm</label>
              <input
                id="confirm-delete"
                className="field"
                autoComplete="off"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
              />
              <div className="mt-3 flex gap-3">
                <button
                  type="button"
                  className="btn-quiet flex-1"
                  onClick={() => {
                    setConfirming(false);
                    setConfirmText("");
                    setDataError("");
                  }}
                >
                  Keep my account
                </button>
                <button
                  type="button"
                  className="btn flex-1 !bg-clay"
                  disabled={dataBusy || confirmText.trim().toUpperCase() !== "DELETE"}
                  onClick={() => void deleteEverything()}
                >
                  {dataBusy ? "Deleting…" : "Delete everything"}
                </button>
              </div>
            </div>
          )}
          {dataError ? <p className="mt-3 rounded-xl bg-clay-soft px-3.5 py-3 text-sm text-clay" role="alert">{dataError}</p> : null}
        </section>
      ) : null}

      {!auth.preview && (isNew || part === "settings") ? (
        <div className="mt-10 border-t border-line pt-6">
          {user.email ? <p className="text-sm text-muted">Signed in as {user.email}</p> : null}
          <button type="button" className="btn-quiet mt-3 w-full" onClick={() => void auth.signOut()}>
            Sign out
          </button>
        </div>
      ) : null}
    </>
  );
}
