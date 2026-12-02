"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useNativeApp } from "@/lib/native";
import { LockedMessage, WithVideoAccess, type Access } from "@/components/video-access";
import { AppTourPlayer } from "@/components/app-tour";
import { APP_TOUR_MINUTES } from "@/lib/app-tour";
import {
  GUIDES,
  LEARN_VIDEOS,
  SHORTS,
  VIDEO_TOPICS,
  YOUTUBE_CHANNEL,
  youTubeEmbed,
  youTubeThumb,
  type LearnVideo,
  type YouTubeVideo,
} from "@/lib/videos";

const VIDEO_HOST = "https://iframe.mediadelivery.net/";

type Playing = { src: string; title: string; tall: boolean };

function PlayBadge({ small = false }: { small?: boolean }) {
  return (
    <span
      className={`flex items-center justify-center rounded-full bg-clay text-white shadow-lg transition group-hover:scale-105 ${
        small ? "size-11" : "size-14"
      }`}
    >
      <svg viewBox="0 0 24 24" className={small ? "ml-0.5 size-5" : "ml-1 size-7"} fill="currentColor" aria-hidden>
        <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
      </svg>
    </span>
  );
}

function LockBadge() {
  return (
    <span className="flex size-10 items-center justify-center rounded-full bg-white/95 text-leaf shadow-lg">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <rect x="5" y="10.5" width="14" height="10" rx="2" />
        <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
      </svg>
    </span>
  );
}

function Player({ playing, onClose }: { playing: Playing; onClose(): void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={playing.title}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#07121f]/90 p-4 pt-[max(1rem,env(safe-area-inset-top))] backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`w-full ${playing.tall ? "max-w-[min(24rem,calc((100dvh-8rem)*9/16))]" : "max-w-4xl"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="min-w-0 truncate font-semibold text-white">{playing.title}</p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-white/15 px-4 text-sm font-semibold text-white hover:bg-white/25"
          >
            Close
          </button>
        </div>
        <div className={`overflow-hidden rounded-2xl bg-black ${playing.tall ? "aspect-[9/16]" : "aspect-video"}`}>
          <iframe
            src={playing.src}
            title={playing.title}
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="size-full"
          />
        </div>
      </div>
    </div>
  );
}

function SectionHead({ title, note, children }: { title: string; note: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
      <div>
        <h2 className="font-display text-2xl text-ink">{title}</h2>
        <p className="mt-1 text-muted">{note}</p>
      </div>
      {children}
    </div>
  );
}

function GuideCard({ v, onPlay }: { v: YouTubeVideo; onPlay(): void }) {
  return (
    <li>
      <button type="button" onClick={onPlay} className="group card block h-full w-full overflow-hidden text-left transition hover:border-leaf">
        <span className="relative block aspect-video overflow-hidden bg-[#0b1626]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={youTubeThumb(v.id)} alt="" loading="lazy" className="size-full object-cover" />
          <span className="absolute bottom-2 left-2">
            <PlayBadge small />
          </span>
          <span className="absolute bottom-2 right-2 rounded-md bg-black/70 px-2 py-0.5 text-xs font-semibold text-white">{v.length}</span>
        </span>
        <span className="block p-4">
          <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-clay">{v.topic}</span>
          <span className="mt-1 block font-semibold text-ink">{v.title}</span>
          <span className="mt-1 block text-sm text-muted">{v.summary}</span>
        </span>
      </button>
    </li>
  );
}

function ShortCard({ v, onPlay }: { v: YouTubeVideo; onPlay(): void }) {
  return (
    <li className="w-40 shrink-0 snap-start sm:w-auto">
      <button type="button" onClick={onPlay} className="group block w-full text-left">
        <span className="relative block aspect-[9/16] overflow-hidden rounded-2xl border border-line bg-[#0b1626]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={youTubeThumb(v.id)} alt="" loading="lazy" className="size-full object-cover" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
          <span className="absolute left-2 top-2 rounded-md bg-black/60 px-1.5 py-0.5 text-xs font-semibold text-white">{v.length}</span>
          <span className="absolute inset-0 flex items-center justify-center">
            <PlayBadge small />
          </span>
          <span className="absolute inset-x-0 bottom-0 p-3 text-sm font-semibold leading-snug text-white">{v.title}</span>
        </span>
      </button>
    </li>
  );
}

function LearnCard({ v, locked, onPlay }: { v: LearnVideo; locked: boolean; onPlay(): void }) {
  return (
    <li>
      <button type="button" onClick={onPlay} className="group card block h-full w-full overflow-hidden text-left transition hover:border-leaf">
        <span className="relative block aspect-video overflow-hidden bg-[#0b1626]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={v.poster} alt="" loading="lazy" width={640} height={360} className={`size-full object-cover ${locked ? "opacity-70" : ""}`} />
          <span className="absolute bottom-2 left-2">{locked ? <LockBadge /> : <PlayBadge small />}</span>
        </span>
        <span className="block p-3 sm:p-4">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-clay sm:text-xs">{v.topic}</span>
          <span className="mt-1 block text-sm font-semibold leading-snug text-ink sm:text-base">{v.title}</span>
          <span className="mt-1 hidden text-sm text-muted sm:block">{v.summary}</span>
        </span>
      </button>
    </li>
  );
}

/** What someone without access sees when they press a Learn video. No joining or prices in the phone apps. */
function LockedPanel({ v, access, native, onClose }: { v: LearnVideo; access: Access; native: boolean; onClose(): void }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={v.title}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#07121f]/70 p-4 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div className="card w-full max-w-md p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-clay">For members</p>
        <h3 className="mt-2 font-display text-2xl text-ink">{v.title}</h3>
        <LockedMessage access={access} native={native} slug={v.slug} />
        <button type="button" onClick={onClose} className="mt-4 min-h-11 text-sm font-semibold text-muted hover:text-ink">
          Not now
        </button>
      </div>
    </div>
  );
}

function Library({ access }: { access: Access }) {
  const native = useNativeApp() !== null;
  const [mounted, setMounted] = useState(false);
  const [topic, setTopic] = useState("All");
  const [playing, setPlaying] = useState<Playing | null>(null);
  const [locked, setLocked] = useState<LearnVideo | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  const match = (t: string) => topic === "All" || t === topic;
  const guides = GUIDES.filter((v) => match(v.topic));
  const shorts = SHORTS.filter((v) => match(v.topic));
  const learn = LEARN_VIDEOS.filter((v) => match(v.topic));
  const member = access === "member";
  // The app tour talks about joining on the website, so it stays out of the phone apps.
  const showTour = mounted && !native && topic === "All";

  const playYouTube = (v: YouTubeVideo) => setPlaying({ src: youTubeEmbed(v.id), title: v.title, tall: v.kind === "short" });
  const playLearn = (v: LearnVideo) => {
    if (access === "loading") return;
    if (!member || !v.embed.startsWith(VIDEO_HOST)) return setLocked(v);
    setPlaying({ src: `${v.embed}${v.embed.includes("?") ? "&" : "?"}autoplay=true`, title: v.title, tall: false });
  };

  return (
    <>
      <div className="sticky top-0 z-10 -mx-5 mt-6 bg-paper/95 px-5 py-3 backdrop-blur">
        <div role="group" aria-label="Filter by topic" className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {["All", ...VIDEO_TOPICS].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTopic(t)}
              aria-pressed={topic === t}
              className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition ${
                topic === t ? "border-leaf bg-leaf text-white" : "border-line bg-card text-ink hover:border-leaf"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {showTour ? (
        <section className="mt-6">
          <SectionHead title="Start here: the app tour" note={`Every feature of the journal in about ${APP_TOUR_MINUTES} minutes.`} />
          <AppTourPlayer className="mt-4" />
        </section>
      ) : null}

      {guides.length ? (
        <section className="mt-10">
          <SectionHead title="Guides" note="Free to watch. Short explainers on the basics." />
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {guides.map((v) => (
              <GuideCard key={v.id} v={v} onPlay={() => playYouTube(v)} />
            ))}
          </ul>
        </section>
      ) : null}

      {shorts.length ? (
        <section className="mt-10">
          <SectionHead title="Quick tips" note="Free to watch. One idea in under a minute." />
          <ul className="-mx-5 mt-4 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0">
            {shorts.map((v) => (
              <ShortCard key={v.id} v={v} onPlay={() => playYouTube(v)} />
            ))}
          </ul>
        </section>
      ) : null}

      {learn.length ? (
        <section className="mt-10">
          <SectionHead
            title="Learn library"
            note={member ? "Every Learn video, ready to watch." : "In-depth videos for members, one for every Learn article."}
          >
            {!member && access !== "loading" ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf-soft px-3 py-1 text-sm font-semibold text-leaf">
                Members
              </span>
            ) : null}
          </SectionHead>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
            {learn.map((v) => (
              <LearnCard key={v.slug} v={v} locked={!member && access !== "loading"} onPlay={() => playLearn(v)} />
            ))}
          </ul>
        </section>
      ) : null}

      <section className="card mt-12 flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h2 className="font-display text-xl text-ink">New videos every week</h2>
          <p className="mt-1 text-muted">Follow us on YouTube to see them first.</p>
        </div>
        <a href={YOUTUBE_CHANNEL} target="_blank" rel="noopener noreferrer" className="btn">
          Open our YouTube channel
        </a>
      </section>

      {playing ? <Player playing={playing} onClose={() => setPlaying(null)} /> : null}
      {locked ? <LockedPanel v={locked} access={access} native={native} onClose={() => setLocked(null)} /> : null}
    </>
  );
}

/** The filters, sections and players of the Videos page. */
export default function VideoLibrary() {
  return <WithVideoAccess>{(access) => <Library access={access} />}</WithVideoAccess>;
}
