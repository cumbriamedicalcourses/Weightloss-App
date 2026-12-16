import type { Article } from "./articles";

/**
 * Articles shown only inside the members' journal, never on the public Learn pages.
 *
 * Content that names prescription-only medicines lives here, not in lib/articles.ts:
 * UK rules ban advertising prescription medicines to the public, and ad platforms
 * flag a landing page (or its scripts) that names them. Import this file only from
 * pages under /journal.
 */
export const INJECTIONS_ARTICLE: Article = {
  slug: "coming-off-weight-loss-injections",
  title: "Coming off weight-loss injections",
  summary: "Why weight often returns after stopping, and the habits that help you keep what you have lost.",
  topic: "Your health",
  minutes: 5,
  video: "https://iframe.mediadelivery.net/embed/818541/014313b8-d469-4299-965f-249670acc360",
  body: [
    { p: "Weight-loss injections such as Wegovy (semaglutide) and Mounjaro (tirzepatide) can help people lose a lot of weight. They work mainly by reducing appetite, so you feel full sooner and think about food less. Many people will stop them at some point, because of cost, side effects, or because their course has come to an end." },
    { p: "This article gives general information to help you plan for that time. It is not medical advice. Always speak to the person who prescribes your injection before you stop or change it." },
    { h: "What happens when you stop" },
    { p: "When the medicine stops, your appetite usually returns to how it was before, often within a few weeks. In the main research studies, people who stopped regained much of the weight they had lost over the following year. In one large study of semaglutide, people had regained about two thirds of their weight loss one year after stopping." },
    { p: "This is not a personal failure. It shows that the medicine was doing some of the work. The aim is to build the habits that can take over that work, ideally before you stop." },
    { h: "Start building habits now" },
    { p: "The best time to prepare is while you are still on the injection and your appetite is low. It is easier to learn new habits when hunger is not fighting you." },
    { list: [
      "Keep logging your food, so you know what a normal day looks like when you stop.",
      "Get into the habit of regular meals. Skipping meals can feel easy on the injection, but it becomes hard once appetite returns.",
      "Learn which foods keep you full for longest. Protein, vegetables, beans, lentils and wholegrains are the best.",
      "Build activity into your week, so it is already part of your routine.",
    ] },
    { h: "Protect your muscle" },
    { p: "When you lose weight quickly, some of what you lose can be muscle. Muscle keeps you strong and steady, and it helps you use more energy each day. Two things help protect it:" },
    { list: [
      "Protein at every meal. The journal sets you a daily protein goal and shows your progress on the Today screen.",
      "Strength exercise on at least two days a week. This does not have to mean a gym. See the article on strength exercise for simple ideas.",
    ] },
    { h: "When you stop" },
    { list: [
      "Expect to feel hungrier. Plan your meals and snacks in advance so you are not caught out.",
      "Keep weighing yourself once a week, on the same day, and watch the trend.",
      "Set a range. Decide in advance how much gain will prompt you to act, for example 2 kg, and what you will do.",
      "Keep moving. Being active most days is one of the habits most strongly linked with keeping weight off.",
      "Use the guide to keeping the weight off. The same approach works after injections.",
    ] },
    { h: "Talk to your prescriber" },
    { p: "Your doctor, nurse or pharmacist can tell you whether to stop all at once or more gradually, and what support is available to you. Tell them if your weight starts rising quickly, if you feel low, or if you have any new symptoms." },
    { h: "Using your journal" },
    { p: "If you record your injections in the journal, the dates appear on your Progress screen and in your GP report, next to your weight. This makes it easy to see, and to show your GP, how your weight has changed since you started and since you stopped." },
  ],
  sources: [
    { text: "Wilding JPH, Batterham RL, Davies M, et al. Weight regain and cardiometabolic effects after withdrawal of semaglutide: the STEP 1 trial extension. Diabetes, Obesity and Metabolism 2022;24(8):1553-1564.", href: "https://doi.org/10.1111/dom.14725" },
    { text: "Aronne LJ, Sattar N, Horn DB, et al. Continued treatment with tirzepatide for maintenance of weight reduction in adults with obesity: the SURMOUNT-4 randomized clinical trial. JAMA 2024;331(1):38-48.", href: "https://doi.org/10.1001/jama.2023.24945" },
    { text: "National Institute for Health and Care Excellence. Semaglutide for managing overweight and obesity. Technology appraisal guidance TA875, 2023.", href: "https://www.nice.org.uk/guidance/ta875" },
    { text: "National Institute for Health and Care Excellence. Tirzepatide for managing overweight and obesity. Technology appraisal guidance TA1026, 2024.", href: "https://www.nice.org.uk/guidance/ta1026" },
    { text: "National Institute for Health and Care Excellence. Overweight and obesity management. NICE guideline NG246, 2025.", href: "https://www.nice.org.uk/guidance/ng246" },
  ],
};
