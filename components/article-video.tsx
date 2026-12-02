"use client";

import { useNativeApp } from "@/lib/native";
import { LockedMessage, WithVideoAccess, type Access } from "@/components/video-access";

function Video({ access, src, title, poster }: { access: Access; src: string; title: string; poster: string }) {
  const native = useNativeApp() !== null;
  if (access === "member") {
    return (
      <div className="mt-6 aspect-video overflow-hidden rounded-2xl border border-line bg-card">
        <iframe
          src={src}
          title={`Video: ${title}`}
          loading="lazy"
          allow="accelerometer; gyroscope; encrypted-media; picture-in-picture"
          allowFullScreen
          className="size-full"
        />
      </div>
    );
  }
  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-card">
      <div className="relative aspect-video bg-[#0b1626]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={poster} alt="" width={640} height={360} className={`size-full object-cover ${access === "loading" ? "" : "opacity-60"}`} />
        {access !== "loading" ? (
          <span className="absolute bottom-3 left-3">
            <span className="flex size-12 items-center justify-center rounded-full bg-white/95 text-leaf shadow-lg">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="5" y="10.5" width="14" height="10" rx="2" />
                <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
              </svg>
            </span>
          </span>
        ) : null}
      </div>
      {access !== "loading" ? (
        <div className="p-5">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-clay">Video for members</p>
          <LockedMessage access={access} native={native} />
        </div>
      ) : null}
    </div>
  );
}

/** The video at the top of a Learn article. Members watch it; everyone else sees a still and can read on. */
export default function ArticleVideo(props: { src: string; title: string; poster: string }) {
  return <WithVideoAccess>{(access) => <Video access={access} {...props} />}</WithVideoAccess>;
}
