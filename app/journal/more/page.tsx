"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { useNativeApp } from "@/lib/native";

interface Item {
  href: string;
  label: string;
  detail: string;
  icon: IconName;
  /** Other words people might search for. */
  words?: string;
  /** Left out of the phone apps, where nothing is sold. */
  webOnly?: boolean;
}

const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: "Help and support",
    items: [
      { href: "/journal/coach", label: "Ask your coach", detail: "Ask anything, answered from your journal", icon: "coach", words: "chat question help advice ai" },
      { href: "/journal/challenge", label: "90-day habit challenge", detail: "One new habit a week for 13 weeks", icon: "flame", words: "challenge habits group" },
      { href: "/journal/exercise", label: "Exercise programme", detail: "Weekly walking and strength sessions, under 50 or 50+", icon: "exercise", words: "exercise programme program workout gym strength walking walk fitness 50 older" },
      { href: "/learn", label: "Learn", detail: "Short articles with videos", icon: "learn", words: "articles read guide information" },
      { href: "/videos", label: "Videos", detail: "Guides, Shorts and the app tour", icon: "video", words: "youtube watch tour" },
    ],
  },
  {
    title: "Food",
    items: [
      { href: "/journal/plans", label: "Meal plans", detail: "Daily menus with swaps", icon: "plans", words: "menu diet breakfast lunch dinner pregnancy breastfeeding" },
      { href: "/journal/recipes", label: "Recipes", detail: "Search our recipes, with calories", icon: "breakfast", words: "recipe cook cooking method ingredients vegetarian vegan indian curry dal high protein" },
      { href: "/journal/eating-out", label: "Eating out and takeaways", detail: "Lighter choices at restaurants", icon: "dinner", words: "restaurant takeaway indian chinese pizza" },
      { href: "/journal/plans/shopping", label: "Shopping list", detail: "Everything for your meal plan", icon: "cart", words: "shop groceries supermarket" },
    ],
  },
  {
    title: "My plan and records",
    items: [
      { href: "/journal/plan", label: "My plan", detail: "Your target, food and exercise", icon: "target", words: "goal target diet" },
      { href: "/journal/progress", label: "Weight and milestones", detail: "Your weight chart and badges", icon: "scale", words: "weigh chart bmi progress streak" },
      { href: "/journal/progress#week", label: "Your week", detail: "Weekly check-in, calories and steps", icon: "progress", words: "check-in steps calories summary" },
      { href: "/journal/progress#body", label: "Measurements and photos", detail: "Waist, hips and progress photos", icon: "ruler", words: "waist body photo picture camera" },
      { href: "/journal/progress#records", label: "Fasting record", detail: "Hours fasted each day", icon: "clock", words: "intermittent fasting" },
      { href: "/journal/injections", label: "Injection record", detail: "The date of each injection", icon: "syringe", words: "injections medicine jab" },
      { href: "/journal/report", label: "Report for your GP", detail: "A one-page summary to print", icon: "report", words: "doctor gp print pdf summary" },
    ],
  },
  {
    title: "Account",
    items: [
      { href: "/journal/profile", label: "My details and target", detail: "Weight, goal, pace and calorie target", icon: "profile", words: "profile name height goal pace calories pregnant job" },
      { href: "/journal/profile#settings", label: "Settings and reminders", detail: "Units, reminders, your data, sign out", icon: "settings", words: "kg stones pounds email reminders download delete data sign out log out" },
      { href: "/journal/membership", label: "Membership", detail: "Your plan, payments and cancelling", icon: "star", words: "payment subscription cancel billing trial" },
      { href: "/journal/membership#invite", label: "Invite a friend", detail: "Share a free month", icon: "gift", words: "refer friend share", webOnly: true },
      { href: "/how-we-calculate", label: "Health sources", detail: "Where every figure comes from", icon: "info", words: "references sources how we calculate" },
    ],
  },
];

function Row({ item }: { item: Item }) {
  return (
    <li>
      <Link href={item.href} className="flex items-center gap-3 px-4 py-3 transition hover:bg-leaf-soft">
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${item.icon === "coach" ? "bg-clay text-white" : "bg-leaf-soft text-leaf"}`}>
          <Icon name={item.icon} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink">{item.label}</span>
          <span className="block truncate text-sm text-muted">{item.detail}</span>
        </span>
        <span aria-hidden className="text-xl text-leaf">›</span>
      </Link>
    </li>
  );
}

/** Every part of the journal in one list, in groups, with a search box. */
export default function MorePage() {
  const native = useNativeApp();
  const [q, setQ] = useState("");
  const groups = GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => !(native && i.webOnly)) }));
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const found = words.length
    ? groups.flatMap((g) => g.items).filter((i) => {
        const text = `${i.label} ${i.detail} ${i.words ?? ""}`.toLowerCase();
        return words.every((w) => text.includes(w));
      })
    : [];

  return (
    <>
      <h1 className="font-display text-3xl text-ink">More</h1>
      <p className="mt-1 text-muted">Everything in your journal, in one place.</p>

      <div className="relative mt-4">
        <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted" />
        <label htmlFor="more-search" className="sr-only">Search the journal</label>
        <input
          id="more-search"
          type="search"
          className="field !pl-11"
          placeholder="Search, such as fasting or GP report"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {words.length ? (
        found.length ? (
          <ul className="card mt-4 divide-y divide-line overflow-hidden">
            {found.map((i) => (
              <Row key={i.href} item={i} />
            ))}
          </ul>
        ) : (
          <p className="mt-6 text-center text-muted">Nothing matches &ldquo;{q.trim()}&rdquo;. Try another word.</p>
        )
      ) : (
        groups.map((g) => (
          <section key={g.title} className="mt-6" aria-label={g.title}>
            <h2 className="px-1 text-sm font-semibold uppercase tracking-wide text-muted">{g.title}</h2>
            <ul className="card mt-2 divide-y divide-line overflow-hidden">
              {g.items.map((i) => (
                <Row key={i.href} item={i} />
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}
