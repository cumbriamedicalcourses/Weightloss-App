"use client";

import { useEffect } from "react";

/** At most one check every few minutes, so switching apps back and forth costs nothing. */
const MIN_GAP_MS = 5 * 60 * 1000;

async function liveVersion(): Promise<string> {
  const res = await fetch("/api/version", { cache: "no-store" });
  if (!res.ok) return "";
  return ((await res.json()) as { version?: string }).version ?? "";
}

/**
 * The phone apps and phone browsers often keep the journal open in the
 * background for days, still running the version that was live when it was
 * first opened. When the journal comes back into view, this checks whether a
 * newer version has gone live since, and if so loads it.
 */
export default function UpdateCheck() {
  useEffect(() => {
    let started = "";
    let lastCheck = 0;
    liveVersion()
      .then((v) => {
        started = v;
        lastCheck = Date.now();
      })
      .catch(() => {});

    const onVisible = () => {
      if (document.visibilityState !== "visible" || !started || Date.now() - lastCheck < MIN_GAP_MS) return;
      lastCheck = Date.now();
      liveVersion()
        .then((v) => {
          if (v && v !== started) window.location.reload();
        })
        .catch(() => {});
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);
  return null;
}
