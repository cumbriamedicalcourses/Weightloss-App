"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

// Speech-to-text with the browser's own speech recognition (Chrome, Edge,
// Safari). The phone apps don't get the button: the Android web view has no
// working speech recognition, and the iPhone app would need new permission
// text in a store build before it may use the microphone. In the apps, and in
// browsers without it (Firefox), people use the microphone on their keyboard.

type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function recognitionClass(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  if (/WeightLossJournalApp/.test(navigator.userAgent)) return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const ERRORS: Record<string, string> = {
  "not-allowed": "The microphone is blocked for this site. Allow it in your browser settings, or type instead.",
  "service-not-allowed": "Voice typing isn't available in this browser right now. Please type instead.",
  "audio-capture": "No microphone was found. Please type instead.",
  "no-speech": "We didn't hear anything. Tap the microphone and try again.",
  network: "Voice typing needs an internet connection. Please type instead.",
  "language-not-supported": "Voice typing isn't available in this browser right now. Please type instead.",
};

/** Joins spoken words onto what is already typed, keeping within the limit. */
export function joinSpoken(before: string, spoken: string, max: number) {
  const words = spoken.trim();
  if (!words) return before;
  const gap = before && !/\s$/.test(before) ? " " : "";
  return (before + gap + words).slice(0, max);
}

const noSubscribe = () => () => {};

/** "yes" when the button can be shown; "app" in the phone apps; "no" in other browsers. */
export function useVoiceSupport(): "unknown" | "yes" | "no" | "app" {
  return useSyncExternalStore(
    noSubscribe,
    () => (/WeightLossJournalApp/.test(navigator.userAgent) ? "app" : recognitionClass() ? "yes" : "no"),
    () => "unknown",
  );
}

export default function VoiceButton({
  value,
  onChange,
  max,
  onError,
}: {
  value: string;
  onChange: (v: string) => void;
  max: number;
  onError: (message: string) => void;
}) {
  const [listening, setListening] = useState(false);
  const rec = useRef<Recognition | null>(null);
  const start = useRef("");

  useEffect(() => () => rec.current?.abort(), []);

  function toggle() {
    if (listening) {
      rec.current?.stop();
      return;
    }
    const Rec = recognitionClass();
    if (!Rec) return;
    onError("");
    const r = new Rec();
    r.lang = "en-GB";
    r.interimResults = true;
    r.continuous = false;
    r.maxAlternatives = 1;
    start.current = value;
    r.onresult = (e) => {
      // Show the words as they come; the last result settles when speech stops.
      let heard = "";
      for (let i = 0; i < e.results.length; i++) heard += e.results[i][0].transcript;
      onChange(joinSpoken(start.current, heard, max));
    };
    r.onerror = (e) => {
      if (e.error !== "aborted") onError(ERRORS[e.error] ?? "Voice typing stopped. Please try again or type instead.");
    };
    r.onend = () => {
      setListening(false);
      rec.current = null;
    };
    rec.current = r;
    try {
      r.start();
      setListening(true);
    } catch {
      onError("Voice typing couldn't start. Please try again or type instead.");
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={listening}
      aria-label={listening ? "Stop listening" : "Say what you had"}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
        listening ? "border-clay bg-clay text-white" : "border-leaf bg-card text-leaf hover:bg-leaf-soft"
      }`}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
      </svg>
      {listening ? (
        <>
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
          </span>
          Listening… tap to stop
        </>
      ) : (
        "Say it instead"
      )}
    </button>
  );
}
