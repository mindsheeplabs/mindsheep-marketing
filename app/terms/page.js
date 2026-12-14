import LegalPage from "../components/LegalPage";

export const metadata = {
  title: "Website terms",
  description: "The terms for using mindsheep.com.au.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage title="Website terms">
      <ol>
        <li>
          <b>This website</b> describes our services. It is general information, not advice for your
          particular business.
        </li>
        <li>
          <b>Results.</b> Figures in our case studies are from those clients. Your results will differ
          and we don’t promise a particular outcome.
        </li>
        <li>
          <b>Example people.</b> The owners described as “not real clients” are examples.
        </li>
        <li>
          <b>Content.</b> The words, images and design are ours or used with permission. Client names
          and logos belong to their owners. Please don’t copy them for commercial use without asking.
        </li>
        <li>
          <b>Other sites.</b> We aren’t responsible for websites we link to.
        </li>
        <li>
          <b>Services.</b> Paid work is covered by what we agree with you in writing. The free first
          month of Google Ads has{" "}
          <a className="u" href="/free-google-ads-month/terms">
            its own terms
          </a>
          .
        </li>
        <li>
          <b>Your rights.</b> Nothing here limits your rights under the Australian Consumer Law. To the
          extent the law allows, we are not liable for indirect loss from using this website.
        </li>
        <li>
          <b>Law.</b> Western Australian law applies.
        </li>
      </ol>
    </LegalPage>
  );
}
