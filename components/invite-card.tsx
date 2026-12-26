"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { useAuth } from "@/lib/auth";
import { FRIEND_TRIAL_DAYS, REFERRAL_CAP, REFERRAL_CREDIT, inviteLink, type ReferralView } from "@/lib/membership-shared";

/**
 * Invite a friend, on the website's Membership page. Not shown in the phone apps,
 * which carry nothing that points people to buy outside the app.
 */
export default function InviteCard() {
  const { getToken } = useAuth();
  const [view, setView] = useState<ReferralView | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const token = await getToken();
        const res = await fetch("/api/referral", { headers: token ? { authorization: `Bearer ${token}` } : {}, cache: "no-store" });
        if (res.ok && live) setView((await res.json()) as ReferralView);
      } catch {
        /* the card simply does not show */
      }
    })();
    return () => {
      live = false;
    };
  }, [getToken]);

  if (!view?.available || !view.code) return null;
  const link = inviteLink(view.code);
  const message = `I use My Weight Loss Journal to keep track of my food, weight and steps. Here's a ${FRIEND_TRIAL_DAYS}-day free trial: ${link}`;

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title: "My Weight Loss Journal", text: message });
        return;
      }
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* the person closed the share sheet */
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard blocked: the link is on screen to copy by hand */
    }
  }

  return (
    <section id="invite" className="card mt-4 scroll-mt-4 p-5" aria-label="Invite a friend">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-clay">Invite a friend</p>
      <h2 className="mt-1 font-display text-2xl text-ink">Give a friend a month free</h2>
      <p className="mt-2 text-muted">
        Friends who join with your link get a {FRIEND_TRIAL_DAYS}-day free trial. When they make their first payment, you get{" "}
        <strong className="text-ink">{REFERRAL_CREDIT.label} off</strong> your next payment.
      </p>
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-paper px-3.5 py-3">
        <span className="min-w-0 flex-1 break-all text-sm font-semibold text-ink">{link.replace("https://", "")}</span>
        <button type="button" onClick={() => void copy()} className="shrink-0 text-sm font-semibold text-leaf">
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <button type="button" className="btn mt-3 w-full" onClick={() => void share()}>
        Share my link
      </button>
      {view.credited || view.waiting ? (
        <p className="mt-4 flex items-center gap-2 text-sm text-ink">
          <Icon name="check" className="size-4 text-leaf" strokeWidth={2.4} />
          {view.credited
            ? `${view.credited} ${view.credited === 1 ? "friend has" : "friends have"} joined: ${REFERRAL_CREDIT.label} credit each.`
            : ""}
          {view.credited && view.waiting ? " " : ""}
          {view.waiting ? `${view.waiting} on a free trial now.` : ""}
        </p>
      ) : null}
      <p className="mt-3 text-xs text-muted">
        Credit is taken off your next payment automatically. Up to {REFERRAL_CAP} credits in any 12 months. Only share your link with
        people you know.
      </p>
    </section>
  );
}
