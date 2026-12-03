import Image from "next/image";
import Topbar from "../components/Topbar";
import Ticks from "../components/Ticks";
import Bit from "../components/Bit";
import Faq from "../components/Faq";
import Plan from "../components/Plan";
import CaseCard from "../components/CaseCard";
import Close from "../components/Close";
import { PeopleGrid } from "../components/People";
import { PERSONAS } from "../data/personas";
import { CASES } from "../components/HomeView";
import { metaFor, faqsFor } from "../lib/content";
import OfferForm from "./OfferForm";

/*
 * The free first month of Google Ads (brief, 3 Dec 2026, from the Sales and
 * Retention meeting of 1 Dec). Rules: "free" always sits next to "you pay
 * only your Google ad spend"; no prices; never promise we WILL beat an agency
 * ("we'll aim to beat it; if we don't, walk away"); results first, AI only as
 * a light line. Proof is from the published case studies only.
 */
const DEFAULT_METADATA = {
  title: "Free first month of Google Ads",
  description:
    "Are your Google Ads actually working? We'll run them free for your first month. You pay only your Google ad spend. SEO and AI SEO included from month two. Perth based, working across Australia.",
  alternates: { canonical: "/free-google-ads-month" },
};

export const metadata = metaFor("/free-google-ads-month", DEFAULT_METADATA);

const HERO_TICKS = [
  "We run your Google Ads free for the first month.",
  "You pay only your Google ad spend.",
  "You see the leads and what each one cost.",
  "SEO and AI SEO included from month two.",
  "No obligation. If it isn't working, walk away.",
];

const byName = (n) => PERSONAS.find((p) => p.name === n);
const IS_THIS_YOU = [
  { ...byName("Mick"), line: "Runs his own Google Ads. The money goes out every month and he can't tell what it brings back." },
  { ...byName("Sarah"), line: "Pays an agency every month and gets a report she doesn't trust. She wants to see real leads." },
  { ...byName("Jim"), line: "Tried Google Ads, spent too much, got too little, and switched them off." },
  { ...byName("Anna"), line: "Needs more patients, but won't risk money on a provider she's never heard of." },
];

const MONTH_ONE = [
  {
    title: "We look before we start",
    body: "Your market, your competitors and any ads you run now. If we don't think we can get you leads, we tell you and stop there.",
  },
  {
    title: "We build the campaign",
    body: "Ads, keywords, tracking and, if you need them, fast landing pages. Allow about two weeks to get going.",
  },
  {
    title: "Your ads go live",
    body: "You pay Google for the clicks, straight from your own account. Our work on your campaign costs you nothing this month.",
    note: "Leads build through the month.",
  },
  {
    title: "We show you the numbers",
    body: "Every lead, what each one cost, and how that compares with what you had before.",
  },
  {
    title: "You decide",
    body: "Carry on from month two, or walk away. If you leave, we remove our campaigns and put things back as they were.",
  },
];

const FROM_MONTH_TWO = [
  "Your Google Ads, managed and improved every week.",
  "Landing pages built and tested for your campaigns.",
  "SEO included, so you are found without paying per click.",
  "AI SEO included, so ChatGPT and Google's AI answers can name you.",
  "A plain-words report every month: leads and cost per lead.",
];

const PROOF = ["/case-studies#highline-sheds", "/case-studies#aldott-homes", "/case-studies#westcoast-hifi"];

export default function FreeGoogleAdsMonthPage() {
  const faqs = faqsFor("free-google-ads-month");
  const proof = PROOF.map((h) => CASES.find((c) => c.href === h)).filter(Boolean);
  return (
    <>
      <Topbar />

      <main>
        {/* 1 · The question and the offer. */}
        <section className="hero">
          <div className="plate hero__grid">
            <div data-reveal data-stagger="90">
              <h1>
                <span className="l1">Are your Google Ads actually working?</span>
                <span className="l2">First month free.</span>
              </h1>
              <Ticks items={HERO_TICKS} ariaLabel="The free first month" />
              <p className="hero__cta">
                <a className="btn btn--accent" href="#claim">
                  Claim your free month
                </a>
                <a className="u" href="#is-this-you">
                  Is this for me?
                </a>
              </p>
              <p className="hero__aside">
                We know we&apos;re good, so the first month is on us. You pay only your Google ad spend.
              </p>
            </div>
            <figure className="hero__photo" data-reveal>
              <Image
                className="face face--1"
                src="/people/owner-tradie.webp"
                alt="A trades business owner at his office desk, smiling."
                width={1024}
                height={1280}
                sizes="(min-width: 900px) 480px, 16px"
                priority
              />
            </figure>
          </div>
        </section>

        {/* 2 · Is this you? */}
        <section className="ways ways--people" id="is-this-you">
          <div className="plate">
            <div className="ways__head">
              <h2 className="sc-display sc-display--md">Is this you?</h2>
              <p>
                Four owners we hear from every week. They are not real clients, but if one of them sounds
                like you, the free month is for you. If you already have more work than you can handle,
                this probably isn&apos;t for you.
              </p>
            </div>
            <PeopleGrid people={IS_THIS_YOU} cols={2} />
          </div>
        </section>

        {/* 3 · The challenge. 4 · Month one. */}
        <article className="story" id="challenge">
          <div className="plate">
            <div className="story__body">
              <Bit title="Take the challenge" id="challenge-bit">
                <p>
                  Running your own ads, or paying an agency? <b>Let us run a campaign free for a month,
                  then compare.</b> Same business, same market, two numbers that matter: how many leads
                  came in, and what each one cost.
                </p>
                <p>
                  We&apos;ll aim to beat what you have now. If we don&apos;t, you walk away, and it cost
                  you nothing but the ad spend you would have spent anyway.
                </p>
              </Bit>
              <Bit title="Human driven, AI powered" id="how-we-afford-it">
                <p>
                  How can we give a month away? Our own tools do the slow parts: checking the account every
                  hour, drafting ads, building landing pages. Our people spend their time on what gets you
                  leads.
                </p>
              </Bit>
            </div>
          </div>
        </article>

        <section id="month-one">
          <Plan
            heading="What happens in month one"
            sub="Five steps. Allow about two weeks to get going, so month one brings fewer leads than the months after."
            steps={MONTH_ONE}
            cta={{ label: "Claim your free month", note: "You pay only your Google ad spend", href: "#claim" }}
          />
        </section>

        {/* 5 · From month two. 6 · Proof. */}
        <article className="story">
          <div className="plate">
            <div className="story__body">
              <Bit title="From month two: everything in one plan" id="month-two">
                <p>
                  Stay, and it becomes a monthly service. <b>SEO and AI SEO are included free</b>, so you
                  are found in Google&apos;s ads, its normal results and the AI answers.
                </p>
                <Ticks items={FROM_MONTH_TWO} ariaLabel="What you get from month two" />
                <p>We talk through the monthly fee with you before you start, so there are no surprises at the end of month one.</p>
              </Bit>
            </div>
          </div>
        </article>

        <section className="ways" id="proof">
          <div className="plate">
            <h2 className="sc-display sc-display--md">What our Google Ads work has done</h2>
            <ol className="cases">
              {proof.map((c) => (
                <CaseCard key={c.href} {...c} />
              ))}
            </ol>
          </div>
        </section>

        {/* 7 · Terms. 8 · Questions. 9 · The form. */}
        <article className="story" id="claim">
          <div className="plate">
            <div className="story__body">
              <Bit title="The terms, in plain words" id="terms">
                <ul>
                  <li>The first month of managing your Google Ads is free. You pay your own Google ad spend.</li>
                  <li>No obligation to continue. You decide at the end of month one.</li>
                  <li>If you stop, we remove the campaigns we added and put things back as they were.</li>
                  <li>The Google Ads account stays yours, always.</li>
                  <li>We choose who we can help, and tell you straight if we can&apos;t.</li>
                  <li>For new clients. Perth based, working with businesses across Australia.</li>
                </ul>
              </Bit>
              <Bit title="Questions people ask" id="faq">
                <Faq items={faqs} />
              </Bit>
              <aside className="aside">
                <div className="book book--inline">
                  <OfferForm />
                </div>
              </aside>
            </div>
          </div>
        </article>

        <Close />
      </main>
    </>
  );
}
