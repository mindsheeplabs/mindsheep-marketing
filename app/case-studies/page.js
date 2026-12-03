import Image from "next/image";
import Topbar from "../components/Topbar";
import StoryHead from "../components/StoryHead";
import CtaCard from "../components/CtaCard";
import Faq from "../components/Faq";
import Others from "../components/Others";
import Close from "../components/Close";
import Drawer from "./Drawer";
import styles from "./page.module.css";
import { metaFor, faqsFor } from "../lib/content";

const DEFAULT_METADATA = {
  title: "Case studies",
  description:
    "Real results for Australian businesses. WillShip, Highline Sheds, WestCoast HiFi, Tick Safe and Progressive Car Sound: more leads, less wasted spend and every enquiry handled, on the same budget.",
  alternates: { canonical: "/case-studies" },
};

// Title, description and og image can be overridden from content/meta.json.
export const metadata = metaFor("/case-studies", DEFAULT_METADATA);

/* ------------------------------------------------------------------ data */

const CASES = [
  {
    id: "willship",
    lead: true,
    client: "WillShip International",
    face: { src: "/clients/nick.png", alt: "Nick Proctor of WillShip International.", w: 150, h: 150 },
    kicker: "WillShip International · Freight and vehicle shipping",
    title: "Two quoting chatbots, and the controls to keep them current",
    body:
      "Freight quotes depend on detail, and every one used to start with a form and a phone call. We built a chatbot that quotes on the spot, then a second one, and a change-control system so WillShip updates pricing and questions themselves.",
    result: "Two chatbots live. Every enquiry complete and quoted, kept current by WillShip’s own team.",
    challenge:
      "Freight and vehicle quotes depend on what, where from, where to, how big and how soon. Nick had built a prototype chatbot himself and could see what it could become. The website sat on an old framework, every change needed a developer, and leads came in half finished, so the sales team spent its day chasing details before it could quote.",
    built: [
      {
        name: "Alex, the freight chatbot.",
        text: "We took Nick’s prototype and made it a commercial system. It qualifies every freight lead in the chat and lands it in the sales system.",
      },
      {
        name: "Sam, the automotive chatbot.",
        text: "An instant-quote wizard behind it prices the 23 variables that set vehicle shipping and returns a real quote during the chat.",
      },
      {
        name: "A change-control system.",
        text: "When pricing or a shipping situation changes, WillShip’s team updates the chatbot and quote system themselves: make the change, test it, roll it out, roll it back if needed. No developer in the loop.",
      },
      {
        name: "Bot-to-deal tracking.",
        text: "Every chat lead is followed through to the deal it became, so WillShip can see which conversations turn into revenue.",
      },
      {
        name: "A full site migration.",
        text: "A current platform with self-serve editing, so page changes no longer wait on a developer.",
      },
      {
        name: "A Get Started funnel.",
        text: "Inside Alex: who you are, what you need, an instant quote, then chat, a written enquiry, a callback or a director call.",
      },
    ],
    results: [
      { value: "5", label: "systems built, all live and in use" },
      { value: "23", label: "pricing variables handled in the chat, so no phone call to quote" },
    ],
    outcomes: [
      "Every enquiry arrives complete and quoted before the sales team sees it",
      "Pricing and questions kept current by WillShip’s own team, with change control",
    ],
    quote: "Great work on the whole project mate, you have done an amazing job. I have just flicked it live.",
    cite: "Nick Proctor, WillShip International",
  },
  {
    id: "highline-sheds",
    client: "Highline Sheds",
    face: { src: "/clients/steve.jpg", alt: "Steve, Owner of Highline Sheds.", w: 90, h: 90 },
    kicker: "Highline Sheds · Sheds and construction",
    title: "Twice the leads, 30 percent less cost",
    body:
      "Highline was paying too much for every enquiry. We restructured their Google Ads so the spend lands on the right searches, and added an AI search campaign underneath. It is already working: Highline is being found for more searches every month.",
    result: "2.09 times the leads at 30.5 percent lower cost, in 3 months.",
    challenge:
      "Highline had strong word of mouth and wanted to grow past it. Google Ads was running but underperforming: high spend, low conversion, and nothing on the organic side in a market where people search before they buy.",
    built:
      "We rebuilt Google Ads from the ground up so each ad only shows for the searches it fits, and cut the spend going to the wrong ones. Our own system watches the account every hour and flags drift before it costs money. Alongside it, an AI search campaign on the shed searches people make when ready to buy. It is already delivering: Highline shows up for more searches each month, in the paid and the organic results.",
    results: [
      { value: "2.09x", label: "the leads" },
      { value: "30.5%", label: "lower cost per lead" },
      { value: "3", label: "months to get there" },
      { value: "Top 3", label: "organic rankings gained" },
    ],
    outcomes: ["Found for more searches every month, and still climbing"],
    quote: "You are doing too well. We are flat out with inquiries.",
    cite: "Steve, Owner, Highline Sheds",
  },
  {
    id: "westcoast-hifi",
    client: "WestCoast HiFi",
    face: { src: "/clients/michael.jpg", alt: "Michael, Director of WestCoast HiFi.", w: 90, h: 90 },
    kicker: "WestCoast HiFi · Consumer electronics",
    title: "A faster store, now with AI-built pages",
    body:
      "A retailer going hard at online sales, with a slow online store. We rebuilt it for speed and restructured Google Shopping. Now we are rolling out whole new pages with AI graphic design and AI copy, trained on their brand.",
    result: "40 percent faster, with sales and return on ad spend up. New pages shipping now.",
    challenge:
      "An established retailer moving hard into online sales. The online store was slow and heavy, which hurt conversion and Google Shopping performance, and the campaigns did not have the structure to compete with the big retailers.",
    built:
      "We rebuilt the online store for speed, a 40 percent gain on page load. Then we restructured Google Shopping so the budget flows to the products that make money instead of spreading thinly across the whole range. Now we are rolling out whole new pages with AI graphic design and AI copy, trained on WestCoast’s branding and the way they write, so every page looks and sounds like them.",
    results: [{ value: "40%", label: "faster pages" }],
    outcomes: ["Online sales up", "Return on ad spend up", "New pages built with AI design and copy, in their own brand"],
    quote: "Reliability and Trust is what David and the team provide for us. We know we are in safe hands.",
    cite: "Michael, Director, WestCoast HiFi",
  },
  {
    id: "ticksafe",
    client: "Tick Safe & The Mozzie Team",
    face: { src: "/clients/ticksafe.png", alt: "Tick Safe and The Mozzie Team logo.", w: 300, h: 300 },
    kicker: "Tick Safe & The Mozzie Team · Tick and mosquito control",
    title: "Back from a broken website, and growing",
    body:
      "A client of ours for years: we built their website and ran their ads. After a spell with another provider, the site had been changed in ways that sent their Google rankings into a slide. They came back, and we put it right.",
    result: "Search clicks up from 275 a month to over 700. Visits from search back above where they were. Ads cost per enquiry halved.",
    challenge:
      "When we narrowed our own focus to Perth, Tick Safe moved to another provider. Changes made to the site after that, including page addresses, hurt it in Google. Visits to the site fell by 44 percent over six months, and its average position in Google slid to around 28, the third page. Tick Safe was left without the help they needed, and came back to us.",
    built: [
      { name: "The site, repaired.", text: "We put right what had been changed and rebuilt the search setup around the pages and searches that bring them work." },
      { name: "Search, rebuilt.", text: "Within a few months their average Google position moved from the third page to the first, and it has held there since." },
      { name: "Google Ads, relaunched.", text: "In September 2026 we relaunched their ads as one focused campaign for people looking to get rid of ticks, with our own system watching the account." },
    ],
    results: [
      { value: "2.6x", label: "Google search clicks a month, from 275 at the low point to over 700" },
      { value: "Page 1", label: "average Google position now about 9, up from about 28" },
      { value: "109%", label: "of their earlier visits from search and other unpaid sources, six months on six months" },
      { value: "49%", label: "lower cost per enquiry from Google Ads since the relaunch" },
    ],
  },

  {
    id: "progressive-car-sound",
    client: "Progressive Car Sound",
    logo: { src: "/clients/progressive-audio.png", alt: "Progressive Car Sound", w: 368, h: 92 },
    kicker: "Progressive Car Sound · Car audio retail",
    title: "$3,500 in the first 6 weeks",
    body:
      "A new website and a Google Ads campaign launched together, with every sale tracked back to the click that started it. The question was whether online would pay for itself. The answer was a number.",
    result: "3,500 dollars of revenue in the first 6 weeks, from a standing start.",
    challenge:
      "Progressive Car Sound needed a website and a way to bring customers to it. The question was a fair one: would online pay for itself, and how fast?",
    built:
      "A new website built from their own products and photos, and a Google Ads campaign launched alongside it. Every sale is tracked back to the click that started it, so the answer to the question is a number, not a guess.",
    results: [{ value: "$3,500", label: "revenue in the first 6 weeks" }],
  },
];

const FAQS = faqsFor("case-studies");

/* --------------------------------------------------------------- pieces */

function Results({ items, outcomes = [] }) {
  return (
    <>
      <ul className={styles.results}>
        {items.map((r) => (
          <li key={r.label} className={styles.result}>
            <div className={styles.rv}>{r.value}</div>
            <div className={styles.rl}>{r.label}</div>
          </li>
        ))}
      </ul>
      {outcomes.length ? (
        <ul className={styles.outcomes}>
          {outcomes.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

function Built({ built }) {
  if (Array.isArray(built)) {
    return (
      <ul className={styles.list}>
        {built.map((b) => (
          <li key={b.name}>
            <b>{b.name}</b> {b.text}
          </li>
        ))}
      </ul>
    );
  }
  return <p>{built}</p>;
}

function StudyCard({ c }) {
  const cls = [styles.cs, c.lead ? styles.lead : ""].filter(Boolean).join(" ");
  return (
    <li className={cls} id={c.id}>
      <article aria-labelledby={`${c.id}-title`}>
        <div className={styles.head}>
          {c.face ? (
            <Image
              className={styles.face}
              src={c.face.src}
              alt={c.face.alt}
              width={c.face.w}
              height={c.face.h}
              sizes="104px"
            />
          ) : (
            <span className={styles.logoTile}>
              <Image src={c.logo.src} alt={c.logo.alt} width={c.logo.w} height={c.logo.h} sizes="104px" />
            </span>
          )}
          <div className={styles.text}>
            <span className={styles.kicker}>{c.kicker}</span>
            <h2 className={styles.t} id={`${c.id}-title`}>
              {c.title}
            </h2>
            <p className={styles.p}>{c.body}</p>
            <p className={styles.r}>{c.result}</p>
          </div>
        </div>

        <Drawer id={c.id} defaultOpen={Boolean(c.lead)} openLabel="Read the full story" closeLabel="Close the story">
          <div className={styles.block}>
            <h3 className={styles.k}>The challenge</h3>
            <p>{c.challenge}</p>
          </div>
          <div className={styles.block}>
            <h3 className={styles.k}>What we built</h3>
            <Built built={c.built} />
          </div>
          <div className={styles.block}>
            <h3 className={styles.k}>Results</h3>
            <Results items={c.results} outcomes={c.outcomes} />
          </div>
          {c.quote ? (
            <blockquote className={styles.quote}>
              <p>{c.quote}</p>
              <cite>{c.cite}</cite>
            </blockquote>
          ) : null}
        </Drawer>
      </article>
    </li>
  );
}

/* ---------------------------------------------------------------- page */

export default function CaseStudiesPage() {
  return (
    <>
      <Topbar />

      <main>
        <article className="story">
          <div className="plate">
            <StoryHead
              kicker="Case studies"
              title="Real businesses. Real numbers."
              lead="Every figure here is from a client account we run or a system we built. No projections, no averages. Builders, freight, sheds and retail, across Australia."
            />
            <ol className="cases">
              {CASES.map((c) => (
                <StudyCard key={c.id} c={c} />
              ))}
              <CtaCard body="A free 30 minute look at your ads, your site and your content, then real, practical ways to get more from the same budget." />
            </ol>
          </div>
        </article>

        <section className={`ways ${styles.faqSection}`} id="faq">
          <div className="plate">
            <div className="ways__head">
              <h2 className="sc-display sc-display--md">Fair questions</h2>
              <p>Short answers. The longer ones happen on the call, with your numbers on the table.</p>
            </div>
            <Faq items={FAQS} openFirst />
          </div>
        </section>

        <Others title="The services behind these results" />
        <Close />
      </main>
    </>
  );
}
