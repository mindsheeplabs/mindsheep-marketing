"use client";
import { useRef, useState } from "react";
import { snapshot } from "../lib/visitor";

/**
 * The free-month lead form. POSTs to /api/contact with offer: "free-google-ads-month"
 * and the extra fields; the route emails it with the full visitor snapshot (meta).
 * On success it fires generate_lead (gtag, or the dataLayer when GTM runs the tags),
 * the same event the booking form sends, with form "free-google-ads-month".
 */
const WHO_RUNS = [
  ["me", "I run them myself"],
  ["agency", "An agency or freelancer"],
  ["staff", "Someone on my team"],
  ["none", "Nobody, we're not running ads yet"],
];

const SPEND = [
  ["none", "Not spending yet"],
  ["under1k", "Under $1,000 a month"],
  ["1k-3k", "$1,000 to $3,000 a month"],
  ["3k-10k", "$3,000 to $10,000 a month"],
  ["10k+", "Over $10,000 a month"],
  ["unsure", "Not sure"],
];

const label = (list, v) => (list.find(([k]) => k === v) || [, "Not specified"])[1];

export default function OfferForm() {
  const [status, setStatus] = useState("idle"); // idle | sending | done | error
  const startedAt = useRef(null);

  async function onSubmit(e) {
    e.preventDefault();
    const f = e.currentTarget;
    setStatus("sending");
    const offer = {
      business: f.business.value,
      website: f.site.value,
      runsAds: label(WHO_RUNS, f.runsAds.value),
      adSpend: label(SPEND, f.adSpend.value),
      phone: f.phone.value,
    };
    const data = {
      name: f.name.value,
      email: f.email.value,
      business: `Free Google Ads month: ${offer.business}`,
      offer: "free-google-ads-month",
      offerFields: offer,
      meta: snapshot({
        variant: "free Google Ads month page",
        fillMs: startedAt.current ? Date.now() - startedAt.current : undefined,
        honeypot: f.website ? f.website.value : "",
      }),
    };
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(String(res.status));
      const lead = { form: "free-google-ads-month", ad_spend: f.adSpend.value || "unset", runs_ads: f.runsAds.value || "unset" };
      f.reset();
      setStatus("done");
      try {
        if (typeof window.gtag === "function") window.gtag("event", "generate_lead", lead);
        else {
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({ event: "generate_lead", ...lead });
        }
      } catch {
        /* analytics must never break the form */
      }
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="book__done" role="status">
        <span className="book__kicker">Got it</span>
        <h2 className="book__title">Thanks. We&apos;ll be in touch within one business day.</h2>
        <p className="book__lead">
          We&apos;ll look at your market and your current ads first, and tell you straight whether we
          think we can get you leads.
        </p>
      </div>
    );
  }

  return (
    <form
      className="book__form offer-form"
      onSubmit={onSubmit}
      onFocusCapture={() => {
        if (!startedAt.current) startedAt.current = Date.now();
      }}
    >
      {/* Honeypot: hidden from people, filled by bots. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
      />
      <span className="book__kicker">Your free month</span>
      <h2 className="book__title">Claim your free first month</h2>
      <p className="book__lead">Seven short fields. It takes about a minute.</p>
      <div className="book__grid">
        <label className="book__field" htmlFor="fm-name">
          <span>Your name</span>
          <input id="fm-name" name="name" type="text" autoComplete="name" required />
        </label>
        <label className="book__field" htmlFor="fm-business">
          <span>Business name</span>
          <input id="fm-business" name="business" type="text" autoComplete="organization" required />
        </label>
        <label className="book__field" htmlFor="fm-site">
          <span>Website (if you have one)</span>
          <input id="fm-site" name="site" type="text" inputMode="url" autoComplete="url" placeholder="yourbusiness.com.au" />
        </label>
        <label className="book__field" htmlFor="fm-runs">
          <span>Who runs your Google Ads now?</span>
          <select id="fm-runs" name="runsAds" defaultValue="" required>
            <option value="" disabled>
              Choose one
            </option>
            {WHO_RUNS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="book__field" htmlFor="fm-spend">
          <span>Monthly Google ad spend</span>
          <select id="fm-spend" name="adSpend" defaultValue="" required>
            <option value="" disabled>
              Choose one
            </option>
            {SPEND.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="book__field" htmlFor="fm-phone">
          <span>Phone</span>
          <input id="fm-phone" name="phone" type="tel" autoComplete="tel" required />
        </label>
        <label className="book__field book__field--wide" htmlFor="fm-email">
          <span>Email</span>
          <input id="fm-email" name="email" type="email" autoComplete="email" required />
        </label>
      </div>
      {status === "error" ? (
        <p className="book__error" role="alert">
          That did not send. Please check your details and try again.
        </p>
      ) : null}
      <div className="book__actions">
        <button className="btn btn--accent" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending" : "Claim my free month"}
        </button>
        <span className="book__note">
          You pay only your Google ad spend. No obligation. See the{" "}
          <a className="u" href="/free-google-ads-month/terms" target="_blank" rel="noopener">
            free month terms
          </a>{" "}
          and our{" "}
          <a className="u" href="/privacy" target="_blank" rel="noopener">
            privacy policy
          </a>
          .
        </span>
      </div>
    </form>
  );
}
