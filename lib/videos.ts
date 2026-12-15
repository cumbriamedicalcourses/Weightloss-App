import { ARTICLES, TOPICS } from "./articles";

/**
 * The video library at /videos.
 *
 * To add a new YouTube video, add one entry to YOUTUBE_VIDEOS below:
 *   - id: the part after "watch?v=" or "shorts/" in the YouTube link
 *   - kind: "short" for a Short, "guide" for a normal (wide) video
 *   - topic: one of TOPICS in lib/articles.ts, so the filters work
 * Newest first is not needed: the page sorts by date.
 *
 * Learn videos come from the articles in lib/articles.ts automatically.
 */

export type YouTubeKind = "short" | "guide";

export interface YouTubeVideo {
  id: string;
  title: string;
  summary: string;
  kind: YouTubeKind;
  topic: string;
  /** Running time, such as "5:42". */
  length: string;
  /** Date it went up on YouTube, as YYYY-MM-DD. */
  published: string;
}

export const YOUTUBE_CHANNEL = "https://www.youtube.com/@myweightlossjournaluk";

export const YOUTUBE_VIDEOS: YouTubeVideo[] = [
  {
    id: "5H2vOc02GyE",
    title: "Why you can't lose weight, even when you really want to: Coach Mark, Ep 2",
    summary: "Lost your motivation? Coach Mark explains 8 common reasons people stop, and 6 simple tools that keep you going without it: if-then plans, a minimum version, an easy home, WOOP, counting habit days and never missing twice.",
    kind: "guide",
    topic: "Body and mind",
    length: "5:40",
    published: "2026-12-15",
  },
  {
    id: "DtI358Wwxl8",
    title: "Stop making these 3 walking mistakes",
    summary: "Walking every day but the scale won't move? Three common walking mistakes and simple fixes: don't eat the calories back, add some brisk minutes, and break up long sitting.",
    kind: "short",
    topic: "Staying on track",
    length: "0:51",
    published: "2026-12-14",
  },
  {
    id: "p9GUX1SxCko",
    title: "Chinese takeaway calories: sweet and sour vs chow mein",
    summary: "How many calories are in popular Chinese takeaway dishes, with simple swaps, using UK food table figures.",
    kind: "short",
    topic: "Food",
    length: "0:55",
    published: "2026-12-13",
  },
  {
    id: "B_5Ecliko9E",
    title: "Why you keep giving up on weight loss: First Session with Coach Mark, Ep 1",
    summary: "A couple tell Coach Mark why they keep quitting, and he shares 3 beginner mindset shifts: progress not perfection, habits for your worst day, and watching habits, not the daily scale.",
    kind: "short",
    topic: "Getting started",
    length: "1:19",
    published: "2026-12-12",
  },
  {
    id: "mRTL84FDWJM",
    title: "If I wanted to lose weight in 2027, this is the plan I'd follow",
    summary: "A simple 4-week plan with one small habit a week: write it down, build a better plate, add 1,000 steps a day and plan the weekend.",
    kind: "guide",
    topic: "Getting started",
    length: "3:45",
    published: "2026-12-11",
  },
  {
    id: "QVwaxLSYvxI",
    title: "Chicken vs veg biryani: which has more calories?",
    summary: "What goes into biryani, and the calories in a 400 g plate of chicken, vegetable and lamb biryani, with UK food table sources.",
    kind: "short",
    topic: "Food",
    length: "1:03",
    published: "2026-12-09",
  },
  {
    id: "kY66T2WM-nw",
    title: "The 7-day weight loss journal challenge",
    summary: "One small habit a day for a week, from writing down what you eat to a short walk after meals.",
    kind: "short",
    topic: "Getting started",
    length: "0:48",
    published: "2026-12-06",
  },
  {
    id: "eEnHhtmmSMs",
    title: "The 5-minute metabolism trick: real or myth?",
    summary: "Why so-called metabolism boosters barely help, and the everyday habits that do.",
    kind: "short",
    topic: "Body and mind",
    length: "0:53",
    published: "2026-12-04",
  },
  {
    id: "uRBbQVi9k-8",
    title: "A realistic 1,600 calorie day (without feeling hungry)",
    summary: "One example day of everyday food, from eggs on toast to salmon and veg, with room for chocolate.",
    kind: "short",
    topic: "Food",
    length: "1:03",
    published: "2026-12-03",
  },
  {
    id: "pW5s0MFwqtY",
    title: "How to track calories without getting overwhelmed",
    summary: "Simple ways to log your food that don't take over your day.",
    kind: "short",
    topic: "Staying on track",
    length: "0:47",
    published: "2026-12-03",
  },
  {
    id: "o09yxUUB8LQ",
    title: "Wegovy and Mounjaro: what to know before a prescription",
    summary: "How weight-loss injections work, who they are for, side effects, warning signs and what happens when you stop. General information only.",
    kind: "guide",
    topic: "Your health",
    length: "4:47",
    published: "2026-12-03",
  },
  {
    id: "cdk3xQEMNag",
    title: "Why you can't lose weight (and 8 ways to fix it)",
    summary: "Eight simple things that make the biggest difference, from a small calorie gap to sleep, steps and weekends.",
    kind: "guide",
    topic: "Getting started",
    length: "5:42",
    published: "2026-12-01",
  },
  {
    id: "2OpZn8I2uvI",
    title: "How weight loss really works",
    summary: "Energy in and energy out in plain English, and how a small daily gap adds up.",
    kind: "guide",
    topic: "Getting started",
    length: "2:18",
    published: "2026-11-29",
  },
  {
    id: "H00iKTz5n5U",
    title: "How to set a weight loss goal you can actually reach",
    summary: "Why a first goal of about 5% works, and how mini goals keep you going.",
    kind: "guide",
    topic: "Getting started",
    length: "1:43",
    published: "2026-11-29",
  },
  {
    id: "51jJMZCxIMs",
    title: "Why your weight goes up overnight",
    summary: "Water, salt and food in your gut explain most day-to-day jumps. Here is why it doesn't matter.",
    kind: "guide",
    topic: "Staying on track",
    length: "1:41",
    published: "2026-11-29",
  },
  {
    id: "tpYvEo26ytU",
    title: "The 10-minute Sunday reset",
    summary: "A short weekly routine that keeps your habits on track.",
    kind: "short",
    topic: "Staying on track",
    length: "0:56",
    published: "2026-12-02",
  },
  {
    id: "swy7B83z4do",
    title: "5 hidden calorie traps",
    summary: "Why you might not be losing weight, and how to spot them.",
    kind: "short",
    topic: "Food",
    length: "1:09",
    published: "2026-12-02",
  },
  {
    id: "5fYQfHrDuD8",
    title: "Set a goal you can actually reach",
    summary: "A realistic first target in under a minute.",
    kind: "short",
    topic: "Getting started",
    length: "0:44",
    published: "2026-12-02",
  },
  {
    id: "Uw9JZvB_rq4",
    title: "5 easy ways to add 3,000 extra steps",
    summary: "No treadmill needed.",
    kind: "short",
    topic: "Body and mind",
    length: "0:57",
    published: "2026-12-01",
  },
  {
    id: "WPR2vPmIsNE",
    title: "3 simple food swaps that cut 400 calories",
    summary: "Swaps that don't leave you hungry.",
    kind: "short",
    topic: "Food",
    length: "1:02",
    published: "2026-12-01",
  },
  {
    id: "gaoMOHAquBI",
    title: "Build a simple daily step routine",
    summary: "Fit more walking into an ordinary day.",
    kind: "short",
    topic: "Body and mind",
    length: "0:45",
    published: "2026-12-01",
  },
  {
    id: "Ln845ViUxds",
    title: "The weekend habit that stalls weight loss",
    summary: "Four hidden weekend habits, and what to do instead.",
    kind: "short",
    topic: "Staying on track",
    length: "0:53",
    published: "2026-11-30",
  },
  {
    id: "hKYQ4Cj1Yrc",
    title: "Scale stuck for 2 weeks? Try these 4 things",
    summary: "What to check before you change anything.",
    kind: "short",
    topic: "Staying on track",
    length: "0:44",
    published: "2026-11-30",
  },
];

export interface LearnVideo {
  slug: string;
  title: string;
  summary: string;
  topic: string;
  embed: string;
  /** Picture shown before the video plays. */
  poster: string;
}

/** Every Learn article that has one of our own videos (members only on the Videos page). */
export const LEARN_VIDEOS: LearnVideo[] = ARTICLES.filter((a) => a.video).map((a) => ({
  slug: a.slug,
  title: a.title,
  summary: a.summary,
  topic: a.topic,
  embed: a.video!,
  poster: `/videos/${a.slug}.jpg`,
}));

export const VIDEO_TOPICS = TOPICS;

const byNewest = (a: YouTubeVideo, b: YouTubeVideo) => b.published.localeCompare(a.published);
export const GUIDES = YOUTUBE_VIDEOS.filter((v) => v.kind === "guide").sort(byNewest);
export const SHORTS = YOUTUBE_VIDEOS.filter((v) => v.kind === "short").sort(byNewest);

export const youTubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
/** The privacy-enhanced player, which sets no cookies until the video is played. */
export const youTubeEmbed = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;

/** "5:42" to ISO 8601 "PT5M42S", for search engines. */
export function isoLength(length: string) {
  const [m, s] = length.split(":").map(Number);
  return `PT${m}M${s}S`;
}
