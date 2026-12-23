import Link from "next/link";
import { FACEBOOK_GROUP } from "@/lib/challenge";
import { FACEBOOK_PAGE, YOUTUBE_CHANNEL } from "@/lib/social";
import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { LearnTabs } from "@/components/app-tabs";

/** Header and footer shared by the public Learn pages. */
export default function LearnChrome({
  children,
  note = "These articles are general information and not medical advice. Speak to your GP before starting a weight loss plan, especially if you have a health condition, are pregnant, or are under 18.",
}: {
  children: ReactNode;
  note?: string;
}) {
  return (
    <>
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-5 py-5">
        <Link href="/"><Logo /></Link>
        <Link href="/journal" className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-semibold text-leaf">
          Open my journal
        </Link>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-16">{children}</main>
      <footer className="border-t border-line">
        <div className="mx-auto w-full max-w-3xl px-5 py-8 text-sm leading-relaxed text-muted">
          <p>{note}</p>
          <p className="mt-3">
            <Link href="/learn" className="underline-offset-4 hover:underline">Learn</Link> ·{" "}
            <Link href="/videos" className="underline-offset-4 hover:underline">Videos</Link> ·{" "}
            <a href={FACEBOOK_PAGE} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">Facebook</a> ·{" "}
            <a href={YOUTUBE_CHANNEL} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">YouTube</a> ·{" "}
            <a href={FACEBOOK_GROUP} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">90-day challenge group</a> ·{" "}
            <Link href="/how-we-calculate" className="underline-offset-4 hover:underline">How we calculate</Link> ·{" "}
            <Link href="/compare" className="underline-offset-4 hover:underline">Compare apps</Link> ·{" "}
            <Link href="/privacy" className="underline-offset-4 hover:underline">Privacy</Link> ·{" "}
            <Link href="/terms" className="underline-offset-4 hover:underline">Terms</Link>
          </p>
          <p className="mt-3">© {new Date().getFullYear()} Productivity Publishing Press. All rights reserved.</p>
        </div>
      </footer>
      <LearnTabs />
    </>
  );
}
