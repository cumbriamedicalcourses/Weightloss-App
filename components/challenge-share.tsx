"use client";

import { useEffect, useRef, useState } from "react";
import { SHARE_TAG, SITE, shareText, type ChallengeSummary } from "@/lib/challenge";

const W = 1080;
const H = 1350;

/** Draws the summary picture: deep blue, with the day, the habit numbers and the site. No weight unless chosen. */
function draw(canvas: HTMLCanvasElement, s: ChallengeSummary, finished: boolean, day: number, weight: string | null) {
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d");
  if (!g) return;
  const font = (weight: number, size: number) => `${weight} ${size}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;

  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#0d3482");
  bg.addColorStop(1, "#17568f");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  g.textAlign = "center";
  g.fillStyle = "rgba(255,255,255,0.85)";
  g.font = font(600, 40);
  g.fillText("MY WEIGHT LOSS JOURNAL", W / 2, 130);

  // Ring showing how far through the 90 days.
  const cx = W / 2;
  const cy = 430;
  const r = 200;
  g.lineWidth = 34;
  g.strokeStyle = "rgba(255,255,255,0.18)";
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = "#f08a4b";
  g.lineCap = "round";
  g.beginPath();
  g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * Math.min(90, day)) / 90);
  g.stroke();

  g.fillStyle = "#ffffff";
  g.font = font(800, finished ? 150 : 170);
  g.fillText(finished ? "90" : String(day), cx, cy + 40);
  g.font = font(600, 40);
  g.fillText(finished ? "DAYS DONE" : "OF 90 DAYS", cx, cy + 100);

  g.font = font(800, 72);
  g.fillText(finished ? "Habit challenge" : "90-day habit", cx, 770);
  g.fillText(finished ? "complete!" : "challenge", cx, 855);

  const stats: [string, string][] = [
    [String(s.daysLogged), "days journal kept"],
    [String(s.habitDays), "habit days ticked off"],
  ];
  if (s.activeDays) stats.push([String(s.activeDays), "active days"]);
  if (weight) stats.push(["", weight]);
  g.font = font(500, 44);
  let y = 960;
  for (const [n, label] of stats.slice(0, 4)) {
    g.fillStyle = "#ffffff";
    g.fillText(n ? `${n} ${label}` : label, cx, y);
    y += 66;
  }

  g.fillStyle = "#f08a4b";
  g.font = font(700, 44);
  g.fillText(SHARE_TAG, cx, H - 130);
  g.fillStyle = "rgba(255,255,255,0.9)";
  g.font = font(500, 40);
  g.fillText(SITE, cx, H - 70);
}

/** A picture and a short text the person can share, for example in the Facebook group. */
export function ChallengeShare({
  summary,
  finished,
  day,
  weightText,
}: {
  summary: ChallengeSummary;
  finished: boolean;
  day: number;
  /** The weight change in the person's unit, e.g. "4.2 kg lighter", or null when there is none to show. */
  weightText: string | null;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [withWeight, setWithWeight] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const weight = withWeight ? weightText : null;
  const text = shareText(summary, { finished, day, weight });

  useEffect(() => {
    if (!canvas.current) return;
    draw(canvas.current, summary, finished, day, weight);
    setImage(canvas.current.toDataURL("image/png"));
  }, [summary, finished, day, weight]);

  async function share() {
    setNote("");
    const c = canvas.current;
    if (!c) return;
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/png"));
    const file = blob ? new File([blob], "90-day-habit-challenge.png", { type: "image/png" }) : null;
    try {
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text });
        return;
      }
      if (navigator.share) {
        await navigator.share({ text, url: `https://${SITE}` });
        return;
      }
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return;
    }
    setNote("Sharing is not available here. Save the picture below and copy the text instead.");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setNote("Text copied.");
    } catch {
      setNote("Could not copy. Press and hold the text to copy it.");
    }
  }

  return (
    <div>
      <canvas ref={canvas} className="hidden" aria-hidden />
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={text} className="mx-auto w-full max-w-xs rounded-2xl border border-line" />
      ) : null}
      {weightText ? (
        <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-sm text-ink">
          <input type="checkbox" className="size-4 accent-leaf" checked={withWeight} onChange={(e) => setWithWeight(e.target.checked)} />
          Show my weight change ({weightText})
        </label>
      ) : null}
      <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-paper p-3 font-sans text-sm text-ink">{text}</pre>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <button type="button" className="btn" onClick={() => void share()}>
          Share
        </button>
        {image ? (
          <a href={image} download="90-day-habit-challenge.png" className="btn-quiet">
            Save picture
          </a>
        ) : null}
      </div>
      <button type="button" className="mt-2 min-h-11 w-full text-sm font-semibold text-leaf hover:underline" onClick={() => void copy()}>
        Copy the text
      </button>
      {note ? (
        <p className="mt-1 text-center text-sm text-muted" aria-live="polite">
          {note}
        </p>
      ) : null}
    </div>
  );
}
