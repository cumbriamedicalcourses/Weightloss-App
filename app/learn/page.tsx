import type { Metadata } from "next";
import Link from "next/link";
import { ARTICLES, TOPICS } from "@/lib/articles";
import LearnChrome from "./chrome";
import { Icon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Learn",
  description:
    "Short, practical guides to losing weight: how it works, setting a goal, plateaus, keeping weight off, coming off injections, strength exercise, emotional eating, sleep and your health.",
};

export default function LearnPage() {
  return (
    <LearnChrome>
      <h1 className="mt-6 font-display text-4xl text-ink">Learn</h1>
      <p className="mt-3 max-w-xl text-lg leading-relaxed text-muted">
        Short, practical guides to go with your journal. Each one takes a few minutes to read, and members can watch a short video with every guide.
      </p>
      <Link href="/videos" className="card mt-6 flex max-w-xl items-center gap-4 p-4 transition hover:border-leaf">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-leaf-soft text-leaf">
          <Icon name="video" className="size-6" />
        </span>
        <span>
          <span className="block font-semibold text-ink">Browse the video library</span>
          <span className="block text-sm text-muted">Guides, quick tips and every Learn video in one place</span>
        </span>
      </Link>
      <p className="mt-4 max-w-xl text-muted">
        Wondering where the numbers come from?{" "}
        <Link href="/how-we-calculate" className="font-semibold text-leaf underline-offset-4 hover:underline">
          See how we calculate calories, with references
        </Link>
        .
      </p>
      {TOPICS.map((topic) => {
        const list = ARTICLES.filter((a) => a.topic === topic);
        if (!list.length) return null;
        return (
          <section key={topic} className="mt-10">
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-clay">{topic}</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {list.map((a) => (
                <li key={a.slug}>
                  <Link href={`/learn/${a.slug}`} className="card block h-full p-5 transition hover:border-leaf">
                    <span className="block font-display text-xl text-ink">{a.title}</span>
                    <span className="mt-1.5 block text-muted">{a.summary}</span>
                    <span className="mt-3 flex items-center gap-3 text-sm text-muted">
                      {a.video ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-leaf-soft px-2.5 py-0.5 font-semibold text-leaf">
                          <Icon name="video" className="size-4" /> Video
                        </span>
                      ) : null}
                      {a.minutes} minute read
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </LearnChrome>
  );
}
