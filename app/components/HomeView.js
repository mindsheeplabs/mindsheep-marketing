import Image from "next/image";
import Topbar from "./Topbar";
import Ticks from "./Ticks";
import ServiceCard from "./ServiceCard";
import CaseCard from "./CaseCard";
import CtaCard from "./CtaCard";
import Plan from "./Plan";
import Close, { DEFAULT_LINES } from "./Close";
import { PeopleGrid } from "./People";
import { PERSONAS, NOT_REAL } from "../data/personas";

import Others from "./Others";

const TICKS = [
  "More leads from the same ad spend.",
  "Found on Google, and in the AI answers.",
  "Real-looking images made from your own photos.",
  "A new website designed and live in weeks, for less.",
  "New campaigns and pages live in days, not weeks.",
];

const FACES = [
  {
    src: "/people/owner-exec-woman.webp",
    alt: "A business owner at her desk in a Perth office, smiling.",
  },
  {
    src: "/people/owner-coffee.webp",
    alt: "A business owner behind the counter of her shop, holding a coffee.",
  },
  {
    src: "/people/owner-shop.webp",
    alt: "A shop owner leaning on his front counter, grinning.",
  },
  {
    src: "/people/owner-tradie.webp",
    alt: "A trades business owner at his office desk, smiling.",
  },
];

const SERVICES = [
  {
    kicker: "Smarter AI Google Ads",
    title: "More leads from the same ad spend",
    line: "Your account checked every hour. New campaigns and pages live in days, not weeks.",
    invite: "Want more from your ads? Click here.",
    href: "/services/smarter-google-ads",
  },
  {
    kicker: "AI search and visibility",
    title: "Found on Google, and in the AI answers",
    line: "Google answers first now, and people ask ChatGPT who to call. We get you into those answers.",
    invite: "Want to be found? Click here.",
    href: "/services/ai-search-visibility",
  },
  {
    kicker: "AI design and websites",
    title: "A website built from what you already have",
    line: "Your photos go in and get upscaled. No photographer, no copywriter. You approve every page.",
    invite: "Want a new website? Click here.",
    href: "/services/ai-design-websites",
  },
  {
    kicker: "ChatGPT for business",
    title: "Get your business into ChatGPT",
    line: "Your free ChatGPT business listing set up, your website made easy for ChatGPT to quote, and ChatGPT Ads.",
    invite: "Want to be in ChatGPT? Click here.",
    href: "/services/chatgpt-for-business",
  },
];

export const CASES = [
  {
    href: "/case-studies#willship",
    face: { src: "/clients/nick.png", alt: "Nick Proctor of WillShip International." },
    kicker: "Case study · WillShip International",
    title: "Quoting in seconds, and they control it",
    body:
      "Their customers ask detailed shipping questions all day. We built a chatbot that asks what an estimator would ask and quotes on the spot, then a second one. Behind them, a change-control system so WillShip updates pricing and questions themselves when things change.",
    result: "Two chatbots live. Every enquiry arrives complete and quoted, and stays right as prices move.",
  },
  {
    href: "/case-studies#westcoast-hifi",
    face: { src: "/clients/michael.jpg", alt: "Michael, Director of WestCoast HiFi.", width: 90, height: 90 },
    kicker: "Case study · WestCoast HiFi",
    title: "A faster store, now with AI-built pages",
    body:
      "WestCoast HiFi's online store was slow. We rebuilt it for speed and restructured Google Shopping. Now we are rolling out whole new pages with AI graphic design and AI copy, trained on their brand and their own words.",
    result: "40 percent faster. Sales and return on ad spend up. New pages shipping now.",
  },
  {
    href: "/case-studies#highline-sheds",
    face: { src: "/clients/steve.jpg", alt: "Steve, Owner of Highline Sheds.", width: 90, height: 90 },
    kicker: "Case study · Highline Sheds",
    title: "Twice the leads, 30 percent less cost",
    body:
      "Highline Sheds was paying too much for every enquiry. We restructured their Google Ads, with our own system watching the account every hour. Now an AI search campaign is getting them found for more searches every month.",
    result: "2.09 times the leads at 30.5 percent lower cost, in three months.",
  },
  {
    href: "/case-studies#ticksafe",
    face: { src: "/clients/ticksafe.png", alt: "Tick Safe and The Mozzie Team logo.", width: 300, height: 300 },
    kicker: "Case study · Tick Safe & The Mozzie Team",
    title: "Half the cost per enquiry",
    body:
      "Tick Safe was spending across several campaigns and paying too much for each enquiry. In September we relaunched their Google Ads as one focused campaign for people searching to get rid of ticks, with our own system watching the account.",
    result: "Cost per enquiry down from $37 to $19, on less than half the ad spend.",
  },
];

const STEPS = [
  {
    title: "A free 30 minute AI marketing assessment",
    body: "We look at your ads, your website and your content, and where the money goes.",
    note: "No obligation.",
  },
  {
    title: "A plain-words plan",
    body: "What we would change, what it costs, and what it should return. No jargon.",
    note: "Still no obligation.",
  },
  {
    title: "We build it with you",
    body: "Campaigns, content and pages, in weeks, with our own system watching from day one.",
  },
  {
    title: "Your numbers change",
    body: "More enquiries, less wasted spend, new pages in days.",
  },
  {
    title: "We keep it running well",
    body: "Every month we check, report in plain words, and improve.",
    note: "A fixed monthly fee, no surprises.",
  },
];

/* ── The free first month of Google Ads (brief, 3 Dec 2026) ─────────────────
   "Free" always sits next to "you pay only your Google ad spend". No prices.
   Results first; "human driven, AI powered" is a light supporting line. */
export const OFFER_HREF = "/free-google-ads-month";

const OFFER_TICKS = [
  "We run your Google Ads free for the first month.",
  "You pay only your Google ad spend.",
  "SEO and AI SEO included from month two.",
  "No obligation. If it isn't working, walk away.",
  "We only take on businesses we can get leads for.",
];

const OFFER_STEPS = [
  {
    title: "Tell us about your business",
    body: "A short form. We look at your market and your ads, and tell you straight if we don't think we can get you leads.",
  },
  {
    title: "We build your campaign",
    body: "Ads, keywords and, if you need them, fast landing pages. It takes about two weeks to get going.",
  },
  {
    title: "Month one is on us",
    body: "We run your Google Ads free. You pay only your Google ad spend.",
    note: "Leads build through the month.",
  },
  {
    title: "Compare the numbers",
    body: "Leads and cost per lead, side by side with what you had before.",
  },
  {
    title: "Stay, or walk away",
    body: "Stay, and from month two it's a paid service with SEO and AI SEO included. Leave, and we remove our campaigns and put things back as they were.",
  },
];

/* The case cards that are about Google Ads results, for the offer-led layout. */
const ADS_CASES = ["/case-studies#highline-sheds", "/case-studies#ticksafe", "/case-studies#westcoast-hifi"];

const IS_THIS_YOU = [
  {
    kicker: "Running your own ads",
    title: "Not sure they're working?",
    line: "You set them up yourself, the money goes out, and you can't tell what it brings back.",
    invite: "We can do it better. See the free month.",
    href: `${OFFER_HREF}#is-this-you`,
  },
  {
    kicker: "Have an agency",
    title: "Take the challenge",
    line: "We'll run your ads free for a month and aim to beat their leads and cost per lead. If we don't, walk away.",
    invite: "See how the challenge works.",
    href: `${OFFER_HREF}#challenge`,
  },
  {
    kicker: "Need more leads",
    title: "Try us without the risk",
    line: "Trades, clinics and service businesses: the first month of management is on us. You pay only your ad spend.",
    invite: "See what month one looks like.",
    href: `${OFFER_HREF}#month-one`,
  },
];

function OfferBand() {
  return (
    <aside className="offer-band" aria-label="Free first month of Google Ads">
      <div className="plate offer-band__in">
        <p>
          <b>Are your Google Ads actually working?</b> We&apos;ll run them free for your first month.{" "}
          <span className="offer-band__small">You pay only your Google ad spend.</span>
        </p>
        <a className="btn btn--sm offer-band__btn" href={OFFER_HREF}>
          See the free month
        </a>
      </div>
    </aside>
  );
}

function Faces() {
  return (
    <figure className="hero__photo" data-reveal>
      {FACES.map((f, i) => (
        <Image
          key={f.src}
          className={`face face--${i + 1}`}
          src={f.src}
          alt={f.alt}
          width={1024}
          height={1280}
          sizes="(min-width: 900px) 480px, 16px"
          priority={i === 0}
        />
      ))}
    </figure>
  );
}

function OfferHero() {
  return (
    <section className="hero">
      <div className="plate hero__grid">
        <div data-reveal data-stagger="90">
          <h1>
            <span className="l1">Are your Google Ads actually working?</span>
            <span className="l2">Your first month is on us.</span>
          </h1>
          <Ticks items={OFFER_TICKS} ariaLabel="The free first month" />
          <p className="hero__cta">
            <a className="btn btn--accent" href={OFFER_HREF}>
              Claim your free month
            </a>
            <a className="u" href="#done">
              See our results
            </a>
          </p>
          <p className="hero__aside">Human driven, AI powered. That&apos;s how we can afford to go first.</p>
        </div>
        <Faces />
      </div>
    </section>
  );
}

/**
 * The homepage. variant:
 *  - "current": today's page (AI first, free assessment).
 *  - "a": today's page with an offer band on top.
 *  - "b": a question-led hero for the free month; services and cases below.
 *  - "c": rebuilt around the free month; other services in a small row.
 */
export default function HomeView({ variant = "current" }) {
  const offer = variant === "b" || variant === "c";
  const cases = variant === "c" ? ADS_CASES.map((h) => CASES.find((c) => c.href === h)).filter(Boolean) : CASES;
  const ctaCard = offer ? (
    <CtaCard
      href={OFFER_HREF}
      title="Do you want to be our next success story?"
      body="We'll run your Google Ads free for the first month. You pay only your Google ad spend, and you see the results before you pay us anything."
      button="Claim your free month"
    />
  ) : (
    <CtaCard body="A free 30 minute look at your ads, your site and your content, then real, practical ways to get more from the same budget. No fluff, no tech speak." />
  );
  return (
    <>
      <Topbar />

      <main>
        {variant === "a" ? <OfferBand /> : null}

        {/* 0 · The sentence. */}
        {offer ? (
          <OfferHero />
        ) : (
          <>
          {/* 0 · The sentence. */}
          <section className="hero">
            <div className="plate hero__grid">
              <div data-reveal data-stagger="90">
                <h1>
                  <span className="l1">We put AI to work in your marketing.</span>
                  <span className="l2">More leads, less spend.</span>
                </h1>
                <Ticks items={TICKS} ariaLabel="What you get" />
                <p className="hero__cta">
                  <a className="btn btn--accent" href="/contact" data-book>
                    Book your free assessment
                  </a>
                  <a className="u" href="#done">
                    See what we have done
                  </a>
                </p>
              </div>
              <Faces />
            </div>
          </section>
          </>
        )}

        {variant === "c" ? (
          <section className="ways" id="is-this-you">
            <div className="plate">
              <div className="ways__head">
                <h2 className="sc-display sc-display--md">Is this you?</h2>
                <p>Three kinds of business we hear from every week. The free month is built for all three.</p>
              </div>
              <ol className="cases cases--three">
                {IS_THIS_YOU.map((s) => (
                  <ServiceCard key={s.href} {...s} />
                ))}
              </ol>
            </div>
          </section>
        ) : (
          <>
          {/* 1 · What we do, all with AI inside. */}
          <section className="ways" id="services">
            <div className="plate">
              <div className="ways__head">
                <h2 className="sc-display sc-display--md">What we do, all with AI inside</h2>
                <p>
                  Four services. Each one has AI doing the slow parts, so the same budget buys you
                  more and the work lands faster. Pick the one you need and read how it works.
                </p>
              </div>
              <ol className="cases">
                {SERVICES.map((s) => (
                  <ServiceCard key={s.href} {...s} />
                ))}
              </ol>
            </div>
          </section>

          {/* 2 · People like you: six illustrative owners, each linking to a service. */}
          <section className="ways ways--people" id="people">
            <div className="plate">
              <div className="ways__head">
                <h2 className="sc-display sc-display--md">People like you</h2>
                <p>{NOT_REAL} Click one to see how it works.</p>
              </div>
              <PeopleGrid people={PERSONAS} field="home" cols={3} linked />
            </div>
          </section>
          </>
        )}

        {/* 3 · What we have done for businesses like yours. */}
        <section className="ways" id="done">
          <div className="plate">
            <h2 className="sc-display sc-display--md">
              {variant === "c" ? "What our Google Ads work has done" : "What we have done for businesses like yours"}
            </h2>
            <ol className="cases">
              {cases.map((c) => (
                <CaseCard key={c.href} {...c} />
              ))}
              {ctaCard}
            </ol>
          </div>
        </section>

        {/* 3 · How it works. */}
        {offer ? (
          <Plan
            heading="How the free month works"
            sub="Five steps, from a short form to numbers you can compare."
            steps={OFFER_STEPS}
            cta={{ label: "Claim your free month", note: "You pay only your Google ad spend", href: OFFER_HREF }}
          />
        ) : (
          <Plan
            heading="How it works"
            sub="Five steps, from a first conversation to marketing that does more with the same money."
            steps={STEPS}
          />
        )}

        {variant === "c" ? <Others title="Everything else we do" /> : null}

        {/* 4 · The close. */}
        <Close
          lines={[
            DEFAULT_LINES[0],
            <>
              Much of this runs on MarketMetrica, our own system, built with Mindsheep Labs. For pure
              software builds, see{" "}
              <a className="u" href="https://mindsheeplabs.com" rel="noopener">
                Mindsheep Labs
              </a>
              .
            </>,
          ]}
        />
      </main>
    </>
  );
}
