"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { AuthProvider, useAuth } from "@/lib/auth";
import { MembershipProvider, useMembership } from "@/lib/use-membership";
import { TRIAL_DAYS } from "@/lib/membership-shared";
import { LEARN_VIDEOS } from "@/lib/videos";

/** Whether this visitor can watch the members' Learn videos. */
export type Access = "loading" | "member" | "signed-out" | "no-access";

function FromMembership({ children }: { children(access: Access): ReactNode }) {
  const { view, error } = useMembership();
  return <>{children(view ? (view.access ? "member" : "no-access") : error ? "no-access" : "loading")}</>;
}

function FromAuth({ children }: { children(access: Access): ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <>{children("loading")}</>;
  if (!user) return <>{children("signed-out")}</>;
  return (
    <MembershipProvider>
      <FromMembership>{children}</FromMembership>
    </MembershipProvider>
  );
}

/** Works out the visitor's access and hands it to the children. */
export function WithVideoAccess({ children }: { children(access: Access): ReactNode }) {
  return (
    <AuthProvider>
      <FromAuth>{children}</FromAuth>
    </AuthProvider>
  );
}

/**
 * Text and buttons for someone who can't watch a members' video.
 * In the phone apps there is no joining or price wording, because membership is bought on the website only.
 */
export function LockedMessage({ access, native, slug }: { access: Access; native: boolean; slug?: string }) {
  return (
    <>
      {native ? (
        <p className="mt-3 text-muted">
          {access === "signed-out"
            ? "Sign in to watch the Learn videos."
            : "This video isn't available on your account. You can still read the article."}
        </p>
      ) : (
        <p className="mt-3 text-muted">
          All {LEARN_VIDEOS.length} Learn videos come with membership, along with your journal, plans and coach. The
          article itself is free to read.
        </p>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        {native ? (
          access === "signed-out" ? (
            <Link href="/login" className="btn">Sign in</Link>
          ) : null
        ) : access === "signed-out" ? (
          <>
            <Link href="/login?new=1" className="btn">Start your {TRIAL_DAYS}-day free trial</Link>
            <Link href="/login" className="btn-quiet">Sign in</Link>
          </>
        ) : (
          <Link href="/journal/membership" className="btn">Start your free trial</Link>
        )}
        {slug ? <Link href={`/learn/${slug}`} className="btn-quiet">Read the article</Link> : null}
      </div>
    </>
  );
}
