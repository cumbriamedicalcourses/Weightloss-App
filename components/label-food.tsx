"use client";

import { useState, type FormEvent } from "react";
import type { FoodResult, MyFood } from "@/lib/types";

type Call = (path: string, init?: RequestInit) => Promise<unknown>;

interface Reading {
  found: boolean;
  productName: string;
  brand: string;
  basis: "100g" | "100ml";
  kcalPer100: number;
  proteinPer100: number | null;
  carbsPer100: number | null;
  fatPer100: number | null;
  servingGrams: number | null;
  servingLabel: string | null;
  packGrams: number | null;
  notes: string;
  left?: number;
}

/** Shrinks a label photo in the browser. Labels need a little more detail than meal photos to stay readable. */
async function shrinkLabel(file: File, maxSide = 1600): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85).split(",")[1];
}

const figure = (v: number | null | undefined) => (v === null || v === undefined ? "" : String(v));
const parse = (v: string) => (v.trim() === "" ? undefined : Number(v));

/**
 * Adds a packaged food that no database has: the person photographs the
 * nutrition panel, AI reads it, and they check every figure before it is
 * saved to their own foods. Typing the figures in works too. The photo is
 * used for the reading and is not kept.
 */
export default function LabelFood({
  call,
  barcode,
  onSaved,
  onCancel,
}: {
  call: Call;
  barcode?: string;
  onSaved: (food: MyFood) => void;
  onCancel: () => void;
}) {
  const [step, setStep] = useState<"photo" | "check">("photo");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [fromPhoto, setFromPhoto] = useState(false);
  const [left, setLeft] = useState<number | undefined>();
  const [form, setForm] = useState({
    name: "",
    basis: "100g" as "100g" | "100ml",
    kcal: "",
    protein: "",
    carbs: "",
    fat: "",
    serving: "",
    servingLabel: "",
    pack: "",
  });
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const unit = form.basis === "100ml" ? "ml" : "g";

  async function read(file: File) {
    setError("");
    setBusy(true);
    try {
      const image = await shrinkLabel(file);
      const r = (await call("/api/label", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image, mediaType: "image/jpeg" }),
      })) as Reading;
      setLeft(r.left);
      if (!r.found) {
        setError(r.notes || "We couldn't find the nutrition table in that photo. Try again with the table filling the picture.");
        return;
      }
      const brand = r.brand.trim();
      const title = r.productName.trim();
      setForm({
        name: brand && !title.toLowerCase().includes(brand.toLowerCase()) ? `${brand} ${title}`.trim() : title,
        basis: r.basis,
        kcal: String(r.kcalPer100),
        protein: figure(r.proteinPer100),
        carbs: figure(r.carbsPer100),
        fat: figure(r.fatPer100),
        serving: figure(r.servingGrams),
        servingLabel: r.servingLabel ?? "",
        pack: figure(r.packGrams),
      });
      setNote(r.notes);
      setFromPhoto(true);
      setStep("check");
    } catch (err) {
      setError((err as Error).message || "That label couldn't be read. Try taking it again.");
    } finally {
      setBusy(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const kcal = Number(form.kcal);
    const serving = parse(form.serving);
    const pack = parse(form.pack);
    const measures: FoodResult["measures"] = [];
    if (serving && serving > 0) measures.push({ label: form.servingLabel.trim() ? `1 serving (${form.servingLabel.trim().slice(0, 30)})` : "1 serving", grams: serving });
    if (pack && pack > 0 && pack !== serving) measures.push({ label: "Whole pack", grams: pack });
    const food: MyFood = {
      id: `mine-${barcode || Date.now().toString(36)}`,
      name: form.name.trim().slice(0, 120),
      kcalPer100g: Math.round(kcal),
      proteinPer100g: parse(form.protein),
      carbsPer100g: parse(form.carbs),
      fatPer100g: parse(form.fat),
      measures,
      origin: fromPhoto ? "photolabel" : "you",
      ...(barcode ? { ref: barcode, barcode } : {}),
      ...(form.basis === "100ml" ? { unit: "ml" as const } : {}),
      addedAt: Date.now(),
    };
    onSaved(food);
  }

  if (step === "photo") {
    return (
      <div className="space-y-4">
        <div>
          <p className="font-semibold text-ink">Add a food from its label</p>
          <p className="mt-1 text-sm text-muted">
            {barcode ? `Barcode ${barcode} isn't in the database yet. ` : ""}
            Take a clear photo of the nutrition table on the pack. We&apos;ll read the figures for you to check, and save the
            food so you can add it again with one tap{barcode ? " or by scanning" : ""}.
          </p>
        </div>
        <label className={`btn w-full cursor-pointer ${busy ? "pointer-events-none opacity-50" : ""}`}>
          {busy ? "Reading the label…" : "Take or choose a photo of the label"}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            disabled={busy}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void read(file);
            }}
          />
        </label>
        {busy ? <p className="text-sm text-muted" role="status">This usually takes a few seconds.</p> : null}
        {error ? <p className="rounded-xl bg-clay-soft px-3.5 py-3 text-sm text-clay">{error}</p> : null}
        <p className="text-sm text-muted">The photo is used to read the label and is not kept. It counts as one of your daily photo estimates.</p>
        <div className="flex gap-3">
          <button type="button" className="btn-quiet flex-1" onClick={onCancel}>Back</button>
          <button type="button" className="btn-quiet flex-1" onClick={() => setStep("check")}>Type the figures in</button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <p className="font-semibold text-ink">{fromPhoto ? "Check the figures" : "Type the figures from the label"}</p>
        <p className="mt-1 text-sm text-muted">
          {fromPhoto ? "Compare each figure with the label and change anything that was misread." : "Use the per 100 g (or per 100 ml) column of the nutrition table."}
        </p>
        {note ? <p className="mt-2 rounded-xl bg-leaf-soft px-3.5 py-3 text-sm text-ink">{note}</p> : null}
      </div>
      <div>
        <label className="label" htmlFor="lf-name">Product name</label>
        <input id="lf-name" required className="field" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="For example, Brand oat bar" />
      </div>
      <fieldset>
        <legend className="label">The label gives figures</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["100g", "100ml"] as const).map((b) => (
            <button
              key={b}
              type="button"
              aria-pressed={form.basis === b}
              className={`min-h-11 rounded-xl border text-sm font-semibold ${form.basis === b ? "border-leaf bg-leaf text-white" : "border-line bg-card text-ink"}`}
              onClick={() => set("basis", b)}
            >
              Per {b === "100g" ? "100 g" : "100 ml"}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="label" htmlFor="lf-kcal">Energy (kcal per 100 {unit})</label>
          <input id="lf-kcal" required className="field" inputMode="numeric" value={form.kcal} onChange={(e) => set("kcal", e.target.value.replace(/\D/g, ""))} />
        </div>
        {(["protein", "carbs", "fat"] as const).map((k) => (
          <div key={k}>
            <label className="label" htmlFor={`lf-${k}`}>{k === "protein" ? "Protein" : k === "carbs" ? "Carbohydrate" : "Fat"} (g)</label>
            <input id={`lf-${k}`} className="field" inputMode="decimal" value={form[k]} onChange={(e) => set(k, e.target.value.replace(/[^0-9.]/g, ""))} />
          </div>
        ))}
        <div>
          <label className="label" htmlFor="lf-serving">One serving ({unit}, optional)</label>
          <input id="lf-serving" className="field" inputMode="decimal" value={form.serving} onChange={(e) => set("serving", e.target.value.replace(/[^0-9.]/g, ""))} />
        </div>
      </div>
      {typeof left === "number" && left <= 5 ? (
        <p className="text-sm text-muted">
          {left === 0 ? "That was your last photo estimate for today." : `${left} photo ${left === 1 ? "estimate" : "estimates"} left today.`}
        </p>
      ) : null}
      <div className="flex gap-3">
        <button type="button" className="btn-quiet flex-1" onClick={() => (fromPhoto ? setStep("photo") : onCancel())}>
          {fromPhoto ? "Retake photo" : "Back"}
        </button>
        <button className="btn flex-1" disabled={!form.name.trim() || form.kcal === "" || Number(form.kcal) > 900}>
          Save food
        </button>
      </div>
    </form>
  );
}
