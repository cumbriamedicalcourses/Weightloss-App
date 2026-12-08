import type { Metadata } from "next";
import LegalPage, { CONTACT_EMAIL } from "@/components/legal-page";
import type { Block } from "@/lib/articles";
import { BOOK_TRIAL_DAYS, FRIEND_TRIAL_DAYS, GUARANTEE_DAYS, LAUNCH_OFFER, PLANS, REFERRAL_CAP, REFERRAL_CREDIT, TRIAL_DAYS } from "@/lib/membership-shared";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The terms for using My Weight Loss Journal.",
};

const contact = CONTACT_EMAIL ? `email ${CONTACT_EMAIL}` : "use the contact details on this website";

const BODY: Block[] = [
  { p: "These terms apply when you use My Weight Loss Journal. By creating an account you agree to them. They are written to be read, so please do." },
  { h: "What the app is" },
  { p: "My Weight Loss Journal is a tool for keeping a record of what you eat, how you move and what you weigh. It also offers meal plans and articles for general information." },
  { h: "Not medical advice" },
  { list: [
    "Nothing in the app is medical advice, a diagnosis or a treatment, and it does not replace a doctor, dietitian or other health professional.",
    "Calorie, nutrition and exercise figures are estimates. Estimates from photos and descriptions can be wrong, so check them before saving.",
    "Speak to your GP before starting a weight loss plan, especially if you have a health condition, take regular medication, are pregnant or breastfeeding, or have or have had an eating disorder.",
    "Stop and seek medical advice if you feel unwell while following a plan.",
  ] },
  { h: "Who can use it" },
  { p: "You must be 18 or over. The app is for your own personal use." },
  { h: "Your account" },
  { p: "Keep your sign-in details private and tell us if you think someone else has used your account. The information you enter is yours. You can download or delete it at any time from your profile, and our privacy policy explains how it is handled." },
  { h: "Membership and payment" },
  { list: [
    `The journal needs a membership: ${PLANS.map((p) => `${p.price} ${p.per}`).join(" or ")}, or the equivalent shown at checkout in your currency. Prices include any VAT that applies.`,
    `Launch offer: if you start a yearly membership between 26 December 2026 and 31 January 2027 (UK time), your first year costs ${LAUNCH_OFFER.price} instead of £79.99. After the first year it renews at the normal yearly price until you cancel. The offer works with any free trial you are given, and the free trial and money-back guarantee apply as usual.`,
    `New members get a ${TRIAL_DAYS}-day free trial. You give your card details to start it, and nothing is taken until the trial ends. If you cancel before then, you pay nothing. The free trial is offered once per person.`,
    `If you own the Weight Loss Journal book and start your membership through the link or QR code in the book (myweightlossjournal.com/book), your free trial is ${BOOK_TRIAL_DAYS} days instead of ${TRIAL_DAYS}. Everything else above applies in the same way, and it replaces the standard trial rather than adding to it.`,
    "When the trial ends, your membership starts and renews automatically every month or year until you cancel. Payments are taken by our payment provider, Stripe, and we never see or keep your full card details.",
    "You can cancel at any time from the Membership page in your profile. Your membership then stays open until the end of the period you have paid for, and is not renewed.",
    `Money-back guarantee: if you are not happy, ask within ${GUARANTEE_DAYS} days of your first payment and we will refund that payment in full. To ask, ${contact}, using the email address on your account. This is on top of your legal rights.`,
    "If we change the price, we will tell you by email at least 30 days before it applies to you, and you can cancel before then.",
    "If a payment fails, we will try again for a short time. If it still fails, the journal is locked until the membership is paid. Your entries are kept and you can still download or delete them.",
    "Deleting your account does not cancel your membership by itself. Please cancel it first on the Membership page.",
  ] },
  { h: "Invite a friend" },
  { list: [
    `Members can share their own invite link from the Membership page. A friend who starts their first membership through it gets a ${FRIEND_TRIAL_DAYS}-day free trial instead of ${TRIAL_DAYS} days. It replaces the standard trial and cannot be added to another trial offer.`,
    `When your friend makes their first payment, you get ${REFERRAL_CREDIT.label} credit on your membership, which is taken off your next payment. It has no cash value and cannot be exchanged.`,
    `You can earn up to ${REFERRAL_CAP} credits in any 12 months. Inviting yourself, using made-up accounts, or posting your link in adverts or on coupon sites does not count, and we may remove credit given in those ways.`,
    "If your friend's first payment is refunded, we may take back the credit it earned. We may change or end the invite scheme, but credit you have already earned stays on your account.",
  ] },
  { h: "Gym partner offers" },
  { list: [
    `Some gyms have their own page on our website, usually reached from a poster at the gym. Starting your first membership through it gives you a ${FRIEND_TRIAL_DAYS}-day free trial instead of ${TRIAL_DAYS} days. Everything else in these terms applies in the same way.`,
    "The gym receives a share of the membership payments made through its page. It does not see your journal, your weight or any other information you enter.",
  ] },
  { h: "The iPhone and Android apps" },
  { list: [
    "The apps are free to download and use the same account and membership as the website. Memberships are bought on our website only and cannot be bought in the apps.",
    "If you allow it, the apps read your daily step count from Apple Health or Health Connect. They read nothing else and never write to them. You can turn this off at any time.",
    "Apple and Google are not part of these terms and are not responsible for the journal, your membership or any support. Any questions go to us.",
  ] },
  { h: "Fair use" },
  { list: [
    "Do not try to break, overload or gain unauthorised access to the service.",
    "Do not use automated tools to send requests in bulk.",
    "Do not upload anything unlawful or anything that is not yours to share.",
  ] },
  { p: "Photo and description estimates have a daily limit for each person so that the service stays available for everyone. We may suspend an account that is misused." },
  { h: "Copyright and our content" },
  { list: [
    "My Weight Loss Journal, its website and apps, and everything in them are © Productivity Publishing Press. All rights reserved.",
    "This includes the text, Learn articles, videos and narration, meal plans and recipes, the Weight Loss Journal book, the logo, the graphics and design, and the software.",
    "You may view and use this content for your own personal, non-commercial use, and print or save a copy of an article or plan for yourself.",
    "You may not copy, republish, sell, share, adapt or use any of it for commercial purposes, including in other apps, websites, social media channels, courses or books, or to train software, without our written permission.",
    "You may share a link to any of our public pages.",
    "The information you enter in your journal stays yours. Food data from public databases such as USDA FoodData Central, Open Food Facts and CoFID remains under their own terms.",
    `To ask for permission, or to tell us about copying you have seen, ${contact}.`,
  ] },
  { h: "Availability and changes" },
  { p: "The app is provided as it is. We work to keep it running and accurate but cannot promise it will always be available or free of errors. We may add, change or remove features, and we will give reasonable notice before closing the service so that you can download your data." },
  { h: "Our responsibility to you" },
  { p: "We are not responsible for losses that we could not reasonably have foreseen, or for decisions you make based on estimates or general information in the app. Nothing in these terms limits any liability that cannot be limited by law, or your rights as a consumer." },
  { h: "Law" },
  { p: "These terms are governed by the law of England and Wales." },
  { h: "Changes and contact" },
  { p: `If we change these terms we will update this page and the date at the top. For any question, ${contact}.` },
];

export default function TermsPage() {
  return <LegalPage title="Terms of use" updated="8 December 2026" body={BODY} />;
}
