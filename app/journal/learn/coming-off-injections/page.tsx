import type { Metadata } from "next";
import InjectionsArticle from "./article";

export const metadata: Metadata = {
  title: "Coming off treatment",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <InjectionsArticle />;
}
