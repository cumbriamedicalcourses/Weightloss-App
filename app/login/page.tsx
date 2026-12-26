import { Suspense } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import LoginForm from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  // The phone apps add this to their user agent, so the app's sign-in page is
  // right from the first frame, with no Google button showing even briefly.
  const inApp = /WeightLossJournalApp/.test((await headers()).get("user-agent") ?? "");
  return (
    <Suspense>
      <LoginForm inApp={inApp} />
    </Suspense>
  );
}
