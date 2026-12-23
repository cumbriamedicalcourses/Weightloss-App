import type { Article } from "@/lib/articles";

/** An article's text and its sources, as shown on a Learn page. */
export default function ArticleBody({ article }: { article: Article }) {
  return (
    <>
      {article.sources?.length ? (
        <p className="mt-4 text-sm text-muted">
          Based on {article.sources.length} published {article.sources.length === 1 ? "source" : "sources"}.{" "}
          <a href="#sources" className="font-semibold text-leaf underline-offset-4 hover:underline">See the sources</a>
        </p>
      ) : null}
      <div className="mt-6 max-w-2xl text-lg leading-relaxed text-ink">
        {article.body.map((b, i) =>
          b.h ? (
            <h2 key={i} className="mt-8 font-display text-2xl text-ink">{b.h}</h2>
          ) : b.list ? (
            <ul key={i} className="mt-4 list-disc space-y-2 pl-6 marker:text-leaf">
              {b.list.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          ) : (
            <p key={i} className="mt-4">{b.p}</p>
          ),
        )}
      </div>

      {article.sources?.length ? (
        <section id="sources" className="mt-10 max-w-2xl scroll-mt-20 border-t border-line pt-6">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-clay">Sources</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-6 text-sm text-muted marker:text-muted">
            {article.sources.map((s) => (
              <li key={s.text}>
                {s.text}{" "}
                {s.href ? (
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="break-all text-leaf underline-offset-2 hover:underline">
                    {s.href.replace(/^https:\/\//, "")}
                  </a>
                ) : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </>
  );
}
