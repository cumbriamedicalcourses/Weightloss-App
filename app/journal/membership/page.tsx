"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import MembershipOffer from "@/components/membership-offer";
import { Icon } from "@/components/icons";
import InviteCard from "@/components/invite-card";
import { GUARANTEE_DAYS, PLANS } from "@/lib/membership-shared";
import { CONTACT_EMAIL } from "@/components/legal-page";
import { useMembership } from "@/lib/use-membership";
import { useNativeApp } from "@/lib/native";

const longDate = (secs: number) =>
  new Date(secs * 1000).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });

function Status() {
  const { view, manage, busy, error, refresh } = useMembership();
  const welcome = useSearchParams().get("welcome") === "1";
  // The phone apps show the membership's state only: no prices, payments or links to change it.
  const native = useNativeApp();

  // Stripe confirms a new membership a moment after the payment page closes, so check again shortly.
  useEffect(() => {
    if (!welcome || view?.access) return;
    const t = setTimeout(refresh, 2500);
    return () => clearTimeout(t);
  }, [welcome, view, refresh]);

  if (!view) return null;

  if (!view.required) {
    return (
      <section className="card p-5">
        <h1 className="font-display text-2xl text-ink">Membership</h1>
        <p className="mt-2 text-muted">Membership has not started yet, so everything in the journal is open to you for now.</p>
      </section>
    );
  }

  if (view.free) {
    return (
      <section className="card p-5">
        <h1 className="font-display text-2xl text-ink">Membership</h1>
        <p className="mt-2 text-muted">
          {view.freeUntil
            ? `Thank you for testing the app. Your account has full access at no charge until ${longDate(view.freeUntil)}.`
            : "Your account has full access at no charge."}
        </p>
      </section>
    );
  }

  if (!view.access) {
    if (welcome) return <p className="card p-5 text-muted" role="status">Confirming your membership…</p>;
    return <MembershipOffer />;
  }

  const plan = PLANS.find((p) => p.id === view.plan);
  const price =
    view.plan === "yearly" && view.onLaunchOffer && view.status === "trialing"
      ? "£59.99 for your first year (launch offer), then £79.99 a year"
      : plan
        ? `${plan.price} ${plan.per}`
        : "your plan";
  let line: string;
  if (native) {
    if (view.status === "trialing" && view.trialEnd) line = `Your free trial runs until ${longDate(view.trialEnd)}.`;
    else if (view.status === "past_due") line = "There is a problem with your membership.";
    else if (view.cancelAtPeriodEnd && view.periodEnd) line = `Your membership stays open until ${longDate(view.periodEnd)}.`;
    else line = "Your membership is active.";
  } else if (view.status === "trialing" && view.trialEnd) {
    line = view.cancelAtPeriodEnd
      ? `Your free trial ends on ${longDate(view.trialEnd)}. You have cancelled, so you will not be charged.`
      : `Your free trial runs until ${longDate(view.trialEnd)}. After that it is ${price}.`;
  } else if (view.status === "past_due") {
    line = "Your last payment did not go through. Please update your card to keep your journal open.";
  } else if (view.cancelAtPeriodEnd && view.periodEnd) {
    line = `Your membership is cancelled and stays open until ${longDate(view.periodEnd)}.`;
  } else {
    line = view.periodEnd ? `${plan?.name ?? "Your"} membership, ${price}. Next payment on ${longDate(view.periodEnd)}.` : "Your membership is active.";
  }

  return (
    <>
      {welcome && !native ? (
        <p className="mb-4 flex items-center gap-2 rounded-2xl bg-clay-soft px-4 py-3 font-semibold text-clay" role="status">
          <Icon name="check" strokeWidth={2.4} /> Welcome! Your membership has started.
        </p>
      ) : null}
      <section className="card p-5">
        <h1 className="font-display text-2xl text-ink">Membership</h1>
        <p className="mt-2 text-ink">{line}</p>
        {error ? <p className="mt-3 rounded-xl bg-clay-soft px-3.5 py-3 text-sm text-clay" role="alert">{error}</p> : null}
        {native ? (
          <p className="mt-4 text-sm text-muted">Membership can&apos;t be changed in this app.</p>
        ) : null}
        {view.canManage && !native ? (
          <button type="button" className="btn-quiet mt-4 w-full" disabled={busy} onClick={() => void manage()}>
            {busy ? "Opening…" : "Change plan, update card or cancel"}
          </button>
        ) : null}
        <p className={`mt-4 text-sm text-muted ${native ? "hidden" : ""}`}>
          {GUARANTEE_DAYS}-day money-back guarantee: ask within {GUARANTEE_DAYS} days of your first payment for a full refund
          {CONTACT_EMAIL ? (
            <>
              {" "}by emailing <a className="font-semibold text-leaf underline-offset-4 hover:underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </>
          ) : null}
          .
        </p>
      </section>
      {native ? null : <InviteCard />}
      <Link href="/journal" className="btn mt-4 w-full">Go to today</Link>
    </>
  );
}

export default function MembershipPage() {
  return (
    <Suspense fallback={null}>
      <Status />
    </Suspense>
  );
}
