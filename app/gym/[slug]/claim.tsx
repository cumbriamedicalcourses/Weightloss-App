"use client";

import Link from "next/link";
import { useEffect } from "react";
import { saveGym } from "@/lib/book-offer";

/** Saves the gym's offer in this browser, then sends the person to create an account. */
export default function ClaimGym({ slug }: { slug: string }) {
  useEffect(() => saveGym(slug), [slug]);
  return (
    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
      <Link href="/login?new=1" className="btn">Start my 30-day free trial</Link>
      <Link href="/login" className="btn-quiet">I already have an account</Link>
    </div>
  );
}
