import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ARTICLES, getArticle } from "@/lib/articles";
import LearnChrome from "../chrome";
import ArticleVideo from "@/components/article-video";
import ArticleBody from "@/components/article-body";

const AMAZON_URL = process.env.NEXT_PUBLIC_AMAZON_URL;
// Videos are only embedded from our video host.
const VIDEO_HOST = "https://iframe.mediadelivery.net/";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[slug]">): Promise<Metadata> {
  const article = getArticle((await params).slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: `/learn/${article.slug}` },
  };
}

export default async function ArticlePage({ params }: PageProps<"/learn/[slug]">) {
  const article = getArticle((await params).slug);
  if (!article) notFound();
  const more = ARTICLES.filter((a) => a.slug !== article.slug && a.topic === article.topic)
    .concat(ARTICLES.filter((a) => a.topic !== article.topic))
    .slice(0, 3);

  return (
    <LearnChrome>
      <p className="mt-6 text-sm">
        <Link href="/learn" className="font-semibold text-leaf underline-offset-4 hover:underline">
          ‹ All articles
        </Link>
      </p>
      <article className="mt-4">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-clay">{article.topic}</p>
        <h1 className="mt-3 font-display text-4xl leading-tight text-ink">{article.title}</h1>
        <p className="mt-3 text-sm text-muted">{article.minutes} minute read</p>

        {article.video?.startsWith(VIDEO_HOST) ? (
          <ArticleVideo src={article.video} title={article.title} poster={`/videos/${article.slug}.jpg`} />
        ) : null}

        <ArticleBody article={article} />
      </article>

      {article.topic === "Pregnancy and new baby" ? (
        <section className="card mt-10 p-6">
          <h2 className="font-display text-2xl text-ink">Pregnancy and breastfeeding meal plans</h2>
          <p className="mt-2 text-muted">
            Seven days of healthy Western and Indian meals, with vegetarian versions and a shopping list. They follow NHS
            advice on foods to avoid, and are for healthy eating, not weight loss.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/journal/plans" className="btn">See the meal plans</Link>
          </div>
        </section>
      ) : (
      <section className="card mt-10 p-6">
        <h2 className="font-display text-2xl text-ink">Put it into practice</h2>
        <p className="mt-2 text-muted">
          Keep your food, exercise and weight in one place, and see where you stand each day.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/journal" className="btn">Open my journal</Link>
          {AMAZON_URL ? (
            <a href={AMAZON_URL} className="btn-quiet" rel="noopener">Get the book on Amazon</a>
          ) : null}
        </div>
      </section>
      )}

      <section className="mt-10">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-clay">Read next</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {more.map((a) => (
            <li key={a.slug}>
              <Link href={`/learn/${a.slug}`} className="card block h-full p-4 transition hover:border-leaf">
                <span className="block font-semibold text-ink">{a.title}</span>
                <span className="mt-1 block text-sm text-muted">{a.minutes} minute read</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </LearnChrome>
  );
}
