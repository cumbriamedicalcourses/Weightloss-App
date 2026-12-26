"use client";

import Link from "next/link";
import ArticleBody from "@/components/article-body";
import ArticleVideo from "@/components/article-video";
import { INJECTIONS_ARTICLE as article } from "@/lib/member-articles";

/**
 * Members-only article. It is a client component on purpose: the journal shows nothing
 * until someone has signed in, so its text never appears in a public page's HTML.
 */
export default function InjectionsArticle() {
  return (
    <>
      <Link href="/journal/injections" className="text-sm font-semibold text-leaf">‹ Injections</Link>
      <article className="mt-2">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-clay">{article.topic}</p>
        <h1 className="mt-3 font-display text-3xl leading-tight text-ink">{article.title}</h1>
        <p className="mt-3 text-sm text-muted">{article.minutes} minute read</p>
        {article.video ? (
          <ArticleVideo src={article.video} title={article.title} poster={`/videos/${article.slug}.jpg`} />
        ) : null}
        <ArticleBody article={article} />
      </article>
    </>
  );
}
