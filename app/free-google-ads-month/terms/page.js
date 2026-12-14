import LegalPage from "../../components/LegalPage";

export const metadata = {
  title: "Free first month of Google Ads: terms",
  description: "What is free, what you pay, and how to leave.",
  alternates: { canonical: "/free-google-ads-month/terms" },
};

export default function FreeMonthTermsPage() {
  return (
    <LegalPage title="Free first month of Google Ads: terms">
      <ol>
        <li>
          <b>What’s free:</b> our work setting up and running your Google Ads campaign for one month,
          including landing pages for the campaign if needed.
        </li>
        <li>
          <b>What you pay:</b> your Google ad spend only, directly to Google from your own account.
        </li>
        <li>
          <b>When the month starts:</b> the day your ads go live. Setup before that, usually about two
          weeks, is also free.
        </li>
        <li>
          <b>Who can have it:</b> businesses we believe we can get leads for. We may decline. One free
          month per business.
        </li>
        <li>
          <b>What we need:</b> access to your Google Ads account and website tracking, and your
          approval before ads go live. You remain responsible for your ad spend and for claims about
          your own products.
        </li>
        <li>
          <b>After the month:</b> nothing continues on a fee unless you agree to it in writing. We tell
          you the monthly fee before you start.
        </li>
        <li>
          <b>If you don’t continue:</b> we remove the campaigns we added, restore what we paused or
          changed, and remove our access. Your account and its data stay yours. Landing pages we built
          are taken down.
        </li>
        <li>
          <b>SEO and AI SEO</b> are included from month two while you stay on the monthly plan.
        </li>
        <li>
          <b>No guarantee:</b> we aim to beat what you have now, but we can’t promise a number of leads
          or a cost per lead.
        </li>
        <li>
          <b>Stopping early:</b> either of us can end the free month at any time by email. Google may
          still charge you for clicks already made.
        </li>
      </ol>
      <p>
        Nothing here limits your rights under the Australian Consumer Law. See also our{" "}
        <a className="u" href="/privacy">
          privacy policy
        </a>
        .
      </p>
    </LegalPage>
  );
}
