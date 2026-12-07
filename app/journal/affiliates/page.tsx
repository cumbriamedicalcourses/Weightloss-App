"use client";

import { useEffect, useState } from "react";
import type { GymReport } from "@/lib/affiliates";
import { gymLink } from "@/lib/gyms";
import { useAuth } from "@/lib/auth";

const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;
const monthName = (m: string) =>
  new Date(`${m}-01T12:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

/** Owner-only: what each partner gym is owed, month by month, after refunds. */
export default function AffiliatesPage() {
  const { getToken } = useAuth();
  const [gyms, setGyms] = useState<GymReport[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const token = await getToken();
        const res = await fetch("/api/affiliates", { headers: token ? { authorization: `Bearer ${token}` } : {}, cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "The report could not be loaded.");
        setGyms(data.gyms as GymReport[]);
      } catch (err) {
        setError((err as Error).message);
      }
    })();
  }, [getToken]);

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Gym partners</h1>
      <p className="mt-2 text-muted">
        Commission owed to each gym, by the month the payment was made. Refunds are already taken off. Pay each month&apos;s total
        at the start of the following month.
      </p>
      {error ? <p className="mt-4 rounded-xl bg-clay-soft px-3.5 py-3 text-sm text-clay" role="alert">{error}</p> : null}
      {gyms && !gyms.length ? <p className="card mt-4 p-5 text-muted">No gym partners yet.</p> : null}
      {gyms?.map((g) => (
        <section key={g.slug} className="card mt-4 p-5">
          <h2 className="font-display text-2xl text-ink">{g.name}</h2>
          <p className="mt-1 break-all text-sm text-muted">{gymLink(g.slug)}</p>
          <p className="mt-2 text-sm text-ink">
            Rate {g.rate} · {g.signups} sign-ups · {g.payingNow} paying now · {pounds(g.totalCommission)} earned in total
          </p>
          {g.months.length ? (
            <table className="mt-4 w-full text-left text-sm">
              <thead className="text-muted">
                <tr>
                  <th className="py-1.5 font-semibold">Month</th>
                  <th className="py-1.5 font-semibold">Payments</th>
                  <th className="py-1.5 font-semibold">Paid</th>
                  <th className="py-1.5 font-semibold">Refunded</th>
                  <th className="py-1.5 text-right font-semibold">Owed</th>
                </tr>
              </thead>
              <tbody>
                {g.months.map((m) => (
                  <tr key={m.month} className="border-t border-line text-ink">
                    <td className="py-1.5">{monthName(m.month)}</td>
                    <td className="py-1.5">{m.payments}</td>
                    <td className="py-1.5">{pounds(m.paid)}</td>
                    <td className="py-1.5">{m.refunded ? pounds(m.refunded) : "-"}</td>
                    <td className="py-1.5 text-right font-semibold">{pounds(m.commission)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-3 text-sm text-muted">No payments yet.</p>
          )}
        </section>
      ))}
    </div>
  );
}
