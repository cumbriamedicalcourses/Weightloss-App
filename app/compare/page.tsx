import type { Metadata } from "next";
import Link from "next/link";
import LearnChrome from "@/app/learn/chrome";
import { Icon } from "@/components/icons";
import { CONTACT_EMAIL } from "@/components/legal-page";
import { GUARANTEE_DAYS, LAUNCH_OFFER_LINE, PLANS, TRIAL_DAYS } from "@/lib/membership-shared";
import { launchOfferLive } from "@/lib/membership";

/**
 * Comparison with other weight-loss apps sold in the UK.
 *
 * UK advertising rules (CAP Code 3.33 to 3.44) allow comparisons only when every point can be checked.
 * So: facts only, each one taken from the other app's own UK website or UK App Store page, with the
 * source listed and the date it was checked. No "better", "best" or "cheapest". Check it again at least
 * every three months and update CHECKED.
 */

export const metadata: Metadata = {
  title: "How we compare with other weight loss apps",
  description:
    "A side-by-side look at the features and prices of My Weight Loss Journal, MyFitnessPal, Lose It!, Nutracheck, Noom and WeightWatchers in the UK, with sources.",
};

const CHECKED = "26 December 2026";

// Built again every hour, so the launch offer line appears and goes on its own.
export const revalidate = 3600;

type Mark = "yes" | "paid" | "no";
interface Cell {
  mark: Mark;
  /** Short note shown under the mark, such as the plan that includes it. */
  note?: string;
}

const APPS = ["My Weight Loss Journal", "MyFitnessPal", "Lose It!", "Nutracheck", "Noom", "WeightWatchers"] as const;

const monthly = PLANS.find((p) => p.id === "monthly")!;
const yearly = PLANS.find((p) => p.id === "yearly")!;

/** Text rows: what you pay and how the plans are split. */
const TEXT_ROWS: { label: string; cells: string[] }[] = [
  {
    label: "UK price",
    cells: [
      `${monthly.price} a month or ${yearly.price} a year`,
      "Free version. Premium listed at £15.99 a month or £64.99 a year (lower offer prices also listed)",
      "Free version. Premium listed at several prices, from £9.99 to £75.99",
      "Free Lite version with daily limits. Paid plans listed from £3.99 to £6.99 a month, or £23.99 to £34.99 a year",
      "Price shown after an online quiz. The UK App Store lists plans from £40.99 to £189.99",
      "From £6 a month (Core) or £8.40 a month (Core+) on a 12-month plan, during a current offer",
    ],
  },
  {
    label: "Plans",
    cells: [
      "One membership with every feature",
      "Free, Premium and Premium+",
      "Free and Premium",
      "Lite (free) and paid",
      "Programme, with optional 1:1 coaching",
      "Core, Core+ and other programmes",
    ],
  },
];

const Y: Cell = { mark: "yes" };
const N: Cell = { mark: "no" };
const P = (note: string): Cell => ({ mark: "paid", note });

/** Feature rows. Order of cells follows APPS. */
const FEATURE_ROWS: { label: string; cells: Cell[] }[] = [
  { label: "Companion paperback journal", cells: [Y, N, N, N, N, N] },
  { label: "Report to take to your GP", cells: [Y, N, N, N, N, N] },
  { label: "Food diary with barcode scanner", cells: [Y, P("Premium"), P("Premium"), Y, Y, Y] },
  { label: "Photo food logging", cells: [Y, P("Premium"), P("Premium"), Y, Y, Y] },
  { label: "Meal plans", cells: [{ mark: "yes", note: "12 plans with a shopping list" }, P("Premium+"), P("Premium"), N, Y, N] },
  { label: "Pregnancy or breastfeeding support", cells: [{ mark: "yes", note: "Meal plans that follow NHS advice" }, N, N, N, N, { mark: "yes", note: "Breastfeeding programme" }] },
  { label: "Coaching or coach chat", cells: [{ mark: "yes", note: "AI coach chat" }, P("AI Coach, Premium"), N, N, { mark: "yes", note: "1:1 coaching optional" }, P("Core+")] },
  { label: "Lessons, articles or videos", cells: [{ mark: "yes", note: "Learn articles and videos" }, N, N, N, { mark: "yes", note: "Daily lessons" }, { mark: "yes", note: "Fitness content, workshops" }] },
  { label: "Steps or activity tracking", cells: [{ mark: "yes", note: "Typed in for now. Automatic in our phone apps, coming soon" }, Y, P("Premium"), Y, Y, Y] },
  { label: "Fasting tracker", cells: [Y, P("Premium"), P("Premium"), Y, Y, N] },
  { label: "Community or challenges", cells: [{ mark: "yes", note: "90-day habit challenge and Facebook group" }, Y, Y, Y, Y, Y] },
];

interface Source {
  app: string;
  text: string;
  href: string;
}

const SOURCES: Source[] = [
  { app: "MyFitnessPal", text: "UK App Store page (prices and Premium features)", href: "https://apps.apple.com/gb/app/myfitnesspal-calorie-counter/id341232718" },
  { app: "MyFitnessPal", text: "Premium page (Free and Premium features)", href: "https://www.myfitnesspal.com/premium" },
  { app: "MyFitnessPal", text: "Premium+ page (meal planner, available in the UK)", href: "https://www.myfitnesspal.com/premium-plus" },
  { app: "Lose It!", text: "UK App Store page (prices and Premium features)", href: "https://apps.apple.com/gb/app/lose-it-calorie-counter/id297368629" },
  { app: "Nutracheck", text: "UK App Store page (prices, features and Lite version)", href: "https://apps.apple.com/gb/app/calorie-counter/id444924121" },
  { app: "Noom", text: "UK App Store page (prices and features)", href: "https://apps.apple.com/gb/app/noom-weight-loss-food-tracker/id634598719" },
  { app: "Noom", text: "Help page on the barcode scanner", href: "https://www.noom.com/support/faqs/using-the-app/logging-and-tracking/food-and-water/2025/10/how-to-search-for-foods-or-use-the-barcode-scanner/" },
  { app: "WeightWatchers", text: "UK plans page (prices and plan features)", href: "https://www.weightwatchers.com/uk/plans" },
  { app: "WeightWatchers", text: "UK Food Scanner page (photo food logging)", href: "https://www.weightwatchers.com/uk/blog/app-features/weightwatchers-food-scanner" },
  { app: "WeightWatchers", text: "UK app guide (barcode scanner, activity sync, community)", href: "https://www.weightwatchers.com/uk/blog/weight-loss/13-things-you-didnt-know-weightwatchersr-app-could-do" },
];

function MarkView({ cell, ours }: { cell: Cell; ours?: boolean }) {
  return (
    <span className="flex flex-col items-center gap-1 text-center">
      {cell.mark === "yes" ? (
        <span className={`flex size-7 items-center justify-center rounded-full text-leaf ${ours ? "bg-card" : "bg-leaf-soft"}`}>
          <Icon name="check" className="size-4" strokeWidth={2.6} />
          <span className="sr-only">Yes</span>
        </span>
      ) : cell.mark === "paid" ? (
        <span className="whitespace-nowrap rounded-full bg-clay-soft px-2 py-0.5 text-xs font-semibold text-clay">Paid tier</span>
      ) : (
        <span className="text-xs text-muted">Not listed</span>
      )}
      {cell.note ? <span className="text-xs leading-snug text-muted">{cell.note}</span> : null}
    </span>
  );
}

const ours = [
  { title: "A paperback to go with it", body: "The Weight Loss Journal paperback has a 14-chapter guide and 26 weeks of journal pages, for people who like writing things down." },
  { title: "Made for the UK", body: "Food search looks first in the UK's official food tables (McCance and Widdowson's CoFID). Meal plans, drinks and the eating out guide are counted from them too, with UK names, units and stones." },
  { title: "A report for your GP", body: "Print or save a tidy summary of your weight, BMI, waist, eating, exercise and alcohol to take to an appointment." },
  { title: "Eating out and takeaways", body: "A members' guide to lighter choices at restaurants, cafés and takeaways, with calories from UK food tables." },
  { title: "Pregnancy and breastfeeding", body: "Meal plans and Learn articles that follow NHS advice. In pregnancy the journal sets no weight-loss target." },
  { title: "Everything in one membership", body: "Photo estimates, barcode scanner, meal plans, coach chat, Learn videos and the 90-day challenge are all in the same plan." },
];

export default function ComparePage() {
  const launch = launchOfferLive();
  return (
    <LearnChrome note="This comparison is for general information. Other apps change their features and prices, so check their own websites before you decide.">
      <h1 className="mt-6 font-display text-4xl text-ink">How we compare</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">
        There are lots of good weight loss apps. Here is what My Weight Loss Journal includes, side by side with five
        popular apps in the UK, so you can choose the one that suits you.
      </p>
      <p className="mt-3 text-sm text-muted">Features and prices checked {CHECKED}</p>

      <h2 className="mt-10 font-display text-2xl text-ink">What you get with us</h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {ours.map((o) => (
          <li key={o.title} className="card p-4">
            <h3 className="font-semibold text-ink">{o.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">{o.body}</p>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 font-display text-2xl text-ink">Side by side</h2>
      <p className="mt-2 text-sm text-muted sm:hidden">Swipe the table sideways to see every app.</p>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-card lg:-mx-32">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <caption className="sr-only">Features and UK prices of six weight loss apps, checked {CHECKED}</caption>
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="sticky left-0 z-10 w-40 bg-card p-3 text-left font-semibold text-muted">
                <span className="sr-only">Feature</span>
              </th>
              {APPS.map((a, i) => (
                <th
                  key={a}
                  scope="col"
                  className={`p-3 text-center align-bottom font-semibold ${i === 0 ? "bg-leaf-soft text-leaf" : "text-ink"}`}
                >
                  {a}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TEXT_ROWS.map((r) => (
              <tr key={r.label} className="border-b border-line align-top">
                <th scope="row" className="sticky left-0 z-10 bg-card p-3 text-left font-semibold text-ink">{r.label}</th>
                {r.cells.map((c, i) => (
                  <td key={i} className={`p-3 text-center text-xs leading-snug ${i === 0 ? "bg-leaf-soft font-semibold text-ink" : "text-muted"}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
            {FEATURE_ROWS.map((r) => (
              <tr key={r.label} className="border-b border-line last:border-0">
                <th scope="row" className="sticky left-0 z-10 bg-card p-3 text-left font-semibold text-ink">{r.label}</th>
                {r.cells.map((c, i) => (
                  <td key={i} className={`p-3 align-top ${i === 0 ? "bg-leaf-soft" : ""}`}>
                    <MarkView cell={c} ours={i === 0} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 max-w-2xl space-y-2 text-sm leading-relaxed text-muted">
        <p>
          <strong className="text-ink">Paid tier</strong> means the feature is only in a paid or higher plan of that app.{" "}
          <strong className="text-ink">Not listed</strong> means we could not find it on that app&rsquo;s UK website or
          UK App Store page on {CHECKED}. It may still be available, or added since.
        </p>
        <p>
          Prices are as shown in the UK on that date, and some include offers. Apps often change their prices, and App
          Store prices can differ from website prices.
        </p>
      </div>

      <section className="card mt-10 max-w-2xl p-6">
        <h2 className="font-display text-2xl text-ink">Try it yourself</h2>
        <p className="mt-2 leading-relaxed text-muted">
          {monthly.price} a month or {yearly.price} a year, with every feature included. Start with a {TRIAL_DAYS}-day free
          trial, and if you are not happy after your first payment, our {GUARANTEE_DAYS}-day money-back guarantee has you
          covered.
        </p>
        {launch ? <p className="mt-3 text-sm text-muted">{LAUNCH_OFFER_LINE}</p> : null}
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/login?new=1" className="btn">Start your {TRIAL_DAYS}-day free trial</Link>
          <Link href="/videos" className="btn-quiet">Watch the app tour</Link>
        </div>
      </section>

      <div className="max-w-2xl">
        <h2 id="sources" className="mt-12 font-display text-2xl text-ink">Sources</h2>
        <p className="mt-2 text-sm text-muted">All checked on {CHECKED}. MyFitnessPal, Lose It!, Nutracheck, Noom and WeightWatchers are trade marks of their owners. We are not connected with any of them.</p>
        <ul className="mt-3 space-y-2 text-sm">
          {SOURCES.map((s) => (
            <li key={s.href}>
              <span className="font-semibold text-ink">{s.app}:</span> {s.text}.{" "}
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="break-all text-leaf underline-offset-2 hover:underline">
                {s.href.replace(/^https:\/\/(www\.)?/, "")}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm leading-relaxed text-muted">
          Spotted something out of date? {CONTACT_EMAIL ? <>Email <a href={`mailto:${CONTACT_EMAIL}`} className="text-leaf underline-offset-2 hover:underline">{CONTACT_EMAIL}</a></> : "Tell us using the contact details on this website"}{" "}
          and we will check it and correct this page.
        </p>
      </div>
    </LearnChrome>
  );
}
