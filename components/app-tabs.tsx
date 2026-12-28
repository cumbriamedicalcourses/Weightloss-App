"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AuthProvider, useAuth } from "@/lib/auth";
import { Icon, type IconName } from "@/components/icons";
import { useQuickAdd } from "@/components/quick-add";

type Tab = { href: string; label: string; icon: IconName; match: (path: string) => boolean };

/** Pages reached from the More page, so More stays lit while one is open. */
const MORE_PATHS = [
  "/journal/more",
  "/journal/profile",
  "/journal/coach",
  "/journal/challenge",
  "/journal/plan",
  "/journal/exercise",
  "/journal/report",
  "/journal/injections",
  "/journal/membership",
  "/journal/affiliates",
  "/journal/model-test",
  "/learn",
  "/videos",
  "/how-we-calculate",
];

const LEFT: Tab[] = [
  { href: "/journal", label: "Today", icon: "today", match: (p) => p === "/journal" },
  {
    href: "/journal/plans",
    label: "Food",
    icon: "plans",
    match: (p) => p.startsWith("/journal/plans") || p === "/journal/eating-out" || p.startsWith("/journal/recipes"),
  },
];
const RIGHT: Tab[] = [
  { href: "/journal/progress", label: "Progress", icon: "progress", match: (p) => p === "/journal/progress" },
  { href: "/journal/more", label: "More", icon: "more", match: (p) => MORE_PATHS.some((m) => p === m || p.startsWith(`${m}/`)) },
];

function TabLink({ tab, path }: { tab: Tab; path: string }) {
  const active = tab.match(path);
  return (
    <li className="flex-1">
      <Link
        href={tab.href}
        aria-current={active ? "page" : undefined}
        className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${
          active ? "text-leaf" : "text-muted hover:text-ink"
        }`}
      >
        <span
          className={`flex h-7 w-12 items-center justify-center rounded-full transition ${active ? "bg-leaf-soft" : ""}`}
        >
          <Icon name={tab.icon} className="size-[22px]" strokeWidth={active ? 2.1 : 1.8} />
        </span>
        {tab.label}
      </Link>
    </li>
  );
}

/** The menu along the bottom of the journal and the Learn pages, with the add button in the middle. */
export default function AppTabs() {
  const path = usePathname();
  const quickAdd = useQuickAdd();
  const plusCls =
    "-mt-7 flex size-14 items-center justify-center rounded-full bg-clay text-white shadow-lg shadow-clay/30 ring-4 ring-card transition hover:brightness-110";
  return (
    <nav
      aria-label="Journal sections"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur print:hidden"
    >
      <ul className="mx-auto flex max-w-xl items-center">
        {LEFT.map((t) => (
          <TabLink key={t.href} tab={t} path={path} />
        ))}
        <li className="flex flex-1 justify-center">
          {quickAdd ? (
            <button type="button" aria-label="Add to your journal" className={plusCls} onClick={quickAdd}>
              <Icon name="plus" className="size-7" strokeWidth={2.4} />
            </button>
          ) : (
            <Link href="/journal?add=1" aria-label="Add to your journal" className={plusCls}>
              <Icon name="plus" className="size-7" strokeWidth={2.4} />
            </Link>
          )}
        </li>
        {RIGHT.map((t) => (
          <TabLink key={t.href} tab={t} path={path} />
        ))}
      </ul>
    </nav>
  );
}

function SignedInTabs() {
  const { user, loading } = useAuth();
  if (loading || !user) return null;
  return (
    <>
      {/* Room at the bottom so the menu never covers the footer. */}
      <div aria-hidden className="h-24 print:hidden" />
      <AppTabs />
    </>
  );
}

/** On the public Learn pages, shows the bottom menu to people who are signed in. */
export function LearnTabs() {
  return (
    <AuthProvider>
      <SignedInTabs />
    </AuthProvider>
  );
}
