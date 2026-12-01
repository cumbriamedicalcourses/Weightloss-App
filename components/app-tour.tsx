"use client";

import { useEffect, useState } from "react";
import { APP_TOUR_MINUTES, APP_TOUR_VIDEO } from "@/lib/app-tour";
import { useNativeApp } from "@/lib/native";

const VIDEO_HOST = "https://iframe.mediadelivery.net/";
const DISMISSED_KEY = "wlj:tour-dismissed";

/** A still of the tour with a play button. The player only loads, and plays, once pressed. */
export function AppTourPlayer({ className = "" }: { className?: string }) {
  const [playing, setPlaying] = useState(false);
  if (!APP_TOUR_VIDEO.startsWith(VIDEO_HOST)) return null;
  const src = `${APP_TOUR_VIDEO}${APP_TOUR_VIDEO.includes("?") ? "&" : "?"}autoplay=true`;
  return (
    <div className={`relative aspect-video overflow-hidden rounded-2xl border border-line bg-[#0b1626] shadow-[0_30px_60px_-30px_rgb(18_40_58/0.6)] ${className}`}>
      {playing ? (
        <iframe
          src={src}
          title="Video: a tour of the Weight Loss Journal app"
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          className="size-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group relative block size-full"
          aria-label={`Play the app tour, about ${APP_TOUR_MINUTES} minutes`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/app-tour-poster.jpg" alt="" width={1280} height={720} className="size-full object-cover" />
          <span className="absolute inset-0 flex items-center justify-end pr-[10%]">
            <span className="flex size-20 items-center justify-center rounded-full bg-clay text-white shadow-lg transition group-hover:scale-105">
              <svg viewBox="0 0 24 24" className="ml-1 size-9" fill="currentColor" aria-hidden>
                <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
              </svg>
            </span>
          </span>
          <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-sm font-semibold text-white">
            {APP_TOUR_MINUTES} min
          </span>
        </button>
      )}
    </div>
  );
}

/**
 * A small box on Today for members who want to see the tour. It opens the player,
 * and can be closed for good. Not shown in the phone apps, because the tour talks
 * about joining on the website.
 */
export function AppTourBox() {
  const native = useNativeApp();
  const [hidden, setHidden] = useState(true);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHidden(localStorage.getItem(DISMISSED_KEY) === "1");
    } catch {
      setHidden(false);
    }
  }, []);
  if (native || hidden || !APP_TOUR_VIDEO.startsWith(VIDEO_HOST)) return null;

  function dismiss() {
    setHidden(true);
    try {
      localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      // Storage can be blocked. The box just comes back next time.
    }
  }

  return (
    <section className="card mt-3 p-4" aria-label="App tour">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => setOpen(!open)} className="min-w-0 flex-1 text-left" aria-expanded={open}>
          <span className="block font-semibold text-ink">Watch the app tour</span>
          <span className="block text-sm text-muted">Every feature in about {APP_TOUR_MINUTES} minutes</span>
        </button>
        <button type="button" onClick={dismiss} className="min-h-9 px-2 text-sm font-semibold text-muted hover:text-ink">
          Hide
        </button>
      </div>
      {open ? <AppTourPlayer className="mt-3" /> : null}
    </section>
  );
}
