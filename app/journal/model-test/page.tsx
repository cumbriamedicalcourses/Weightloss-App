"use client";

import { useState, type FormEvent } from "react";
import { shrink } from "@/components/add-food";
import { useAuth } from "@/lib/auth";
import type { EstimateResult } from "@/lib/types";

type Run =
  | { ok: true; model: string; ms: number; result: EstimateResult; usage: { input: number; output: number; costUsd: number | null } }
  | { ok: false; model: string; ms: number; refused?: true; error?: string };

interface Trial {
  label: string;
  runs: Run[];
}

/** An approximate rate, only for showing costs in pence. */
const USD_TO_GBP = 0.79;

const NAMES: Record<string, string> = {
  "claude-opus-5-5": "Opus 5.5 (now)",
  "claude-sonnet-5-5": "Sonnet 5.5",
};
const nameOf = (model: string) =>
  Object.entries(NAMES).find(([id]) => model.startsWith(id))?.[1] ?? model;
const totalOf = (r: EstimateResult) => r.items.reduce((s, i) => s + i.calories, 0);
const proteinOf = (r: EstimateResult) => r.items.reduce((s, i) => s + (i.protein ?? 0), 0);
const pence = (usd: number | null) => (usd === null ? "?" : `${(usd * USD_TO_GBP * 100).toFixed(1)}p`);

function summary(trials: Trial[]) {
  const lines = trials.map((t, n) => {
    const parts = t.runs.map((r) =>
      r.ok
        ? `${nameOf(r.model)}: ${totalOf(r.result)} kcal, ${proteinOf(r.result)} g protein, ${r.result.confidence}, ${pence(r.usage.costUsd)}, ${(r.ms / 1000).toFixed(1)} s`
        : `${nameOf(r.model)}: no estimate`,
    );
    return `${n + 1}. ${t.label}\n   ${parts.join("\n   ")}`;
  });
  return lines.join("\n");
}

/** Owner-only page that compares the app's model with a cheaper one on the same meal. */
export default function ModelTestPage() {
  const { getToken } = useAuth();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [trials, setTrials] = useState<Trial[]>([]);
  const [copied, setCopied] = useState(false);

  async function run(label: string, payload: object) {
    setError("");
    setBusy(true);
    try {
      const token = await getToken();
      const res = await fetch("/api/estimate-compare", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setTrials((t) => [{ label, runs: data.runs as Run[] }, ...t]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function photo(file: File) {
    const image = await shrink(file);
    await run(`Photo: ${file.name}`, { image, mediaType: "image/jpeg" });
  }

  async function describe(e: FormEvent) {
    e.preventDefault();
    await run(`Typed: ${text.trim()}`, { text });
    setText("");
  }

  const done = trials.flatMap((t) => t.runs).filter((r) => r.ok);
  const averages = Object.keys(NAMES).map((id) => {
    const mine = done.filter((r) => r.model.startsWith(id)) as Extract<Run, { ok: true }>[];
    const cost = mine.reduce((s, r) => s + (r.usage.costUsd ?? 0), 0);
    return { id, n: mine.length, cost: mine.length ? cost / mine.length : null };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-ink">Model test</h1>
        <p className="mt-1 text-sm text-muted">
          Only you can use this page. Each photo or description goes to both models with the same instructions the app
          uses. Nothing is saved to your diary and it doesn&apos;t use up your daily estimates. Costs in pence are
          approximate (US$1 = £{USD_TO_GBP}).
        </p>
      </div>

      <div className="card space-y-4 p-4">
        <label className="btn block w-full cursor-pointer text-center">
          {busy ? "Asking both models…" : "Take or choose a meal photo"}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={busy}
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void photo(f);
            }}
          />
        </label>
        <form onSubmit={describe} className="space-y-2">
          <label className="label" htmlFor="model-test-text">Or describe a meal</label>
          <textarea
            id="model-test-text"
            className="field min-h-20"
            value={text}
            maxLength={600}
            onChange={(e) => setText(e.target.value)}
            placeholder="For example, chicken tikka masala with pilau rice and a naan"
          />
          <button className="btn-quiet w-full" disabled={busy || text.trim().length < 3}>
            Compare this description
          </button>
        </form>
        {error ? <p className="text-sm text-red-700" role="alert">{error}</p> : null}
      </div>

      {trials.length ? (
        <div className="card space-y-2 p-4 text-sm">
          <p className="font-semibold text-ink">Average cost per estimate so far</p>
          {averages.map((a) => (
            <p key={a.id} className="flex justify-between">
              <span>{NAMES[a.id]}</span>
              <span className="tabular-nums">{a.n ? `${pence(a.cost)} over ${a.n}` : "none yet"}</span>
            </p>
          ))}
          <button
            type="button"
            className="btn-quiet mt-2 w-full"
            onClick={async () => {
              await navigator.clipboard.writeText(summary([...trials].reverse()));
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? "Copied" : "Copy all results to paste into chat"}
          </button>
        </div>
      ) : null}

      {trials.map((t, n) => (
        <section key={trials.length - n} className="space-y-2">
          <h2 className="text-sm font-semibold text-ink">{t.label}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {t.runs.map((r) => (
              <div key={r.model} className="card space-y-2 p-3 text-sm">
                <p className="font-semibold text-ink">{nameOf(r.model)}</p>
                {r.ok ? (
                  <>
                    <ul className="space-y-1">
                      {r.result.items.map((i, k) => (
                        <li key={k} className="flex justify-between gap-2">
                          <span>
                            {i.name} <span className="text-muted">({i.portion})</span>
                          </span>
                          <span className="shrink-0 tabular-nums">{i.calories}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="flex justify-between border-t border-line pt-1 font-semibold text-ink">
                      <span>Total</span>
                      <span className="tabular-nums">{totalOf(r.result)} kcal</span>
                    </p>
                    <p className="text-muted">
                      Protein {proteinOf(r.result)} g · {r.result.confidence} confidence
                    </p>
                    {r.result.notes ? <p className="text-muted">{r.result.notes}</p> : null}
                    <p className="text-muted">
                      Cost {pence(r.usage.costUsd)} · {(r.ms / 1000).toFixed(1)} s · {r.usage.input} in / {r.usage.output} out tokens
                    </p>
                  </>
                ) : (
                  <p className="text-muted">{r.error ?? "The model couldn't estimate this one."}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
