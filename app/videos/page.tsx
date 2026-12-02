import type { Metadata } from "next";
import LearnChrome from "../learn/chrome";
import VideoLibrary from "@/components/video-library";
import { YOUTUBE_VIDEOS, isoLength, youTubeThumb } from "@/lib/videos";

const SITE = "https://myweightlossjournal.com";

export const metadata: Metadata = {
  title: "Videos",
  description:
    "Free weight loss videos and quick tips: how weight loss works, setting a goal, food swaps, steps and plateaus. Members also get the full Learn video library.",
  alternates: { canonical: "/videos" },
};

/** Tells search engines about the free videos on this page. */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: YOUTUBE_VIDEOS.map((v, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "VideoObject",
      name: v.title,
      description: v.summary,
      thumbnailUrl: youTubeThumb(v.id),
      uploadDate: v.published,
      duration: isoLength(v.length),
      embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`,
      contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
      url: `${SITE}/videos`,
    },
  })),
};

export default function VideosPage() {
  return (
    <LearnChrome note="These videos are general information and not medical advice. Speak to your GP before starting a weight loss plan, especially if you have a health condition, are pregnant, or are under 18.">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <h1 className="mt-6 font-display text-4xl text-ink">Videos</h1>
      <p className="mt-3 max-w-xl text-lg leading-relaxed text-muted">
        Short, practical videos to go with your journal. Pick a topic, or scroll for guides, quick tips and the Learn library.
      </p>
      <VideoLibrary />
    </LearnChrome>
  );
}
