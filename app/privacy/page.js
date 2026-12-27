import LegalPage from "../components/LegalPage";

export const metadata = {
  title: "Privacy policy",
  description: "What mindsheep.com.au collects, why, and who else handles it.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy">
      <p>
        We are a marketing agency based in Perth. This page says what we collect through
        mindsheep.com.au, why, and who else handles it.
      </p>

      <h2>What you give us</h2>
      <ul>
        <li>
          <b>Booking form:</b> your name, email, what your business does and where you are stuck,
          and your monthly budget range if you choose one.
        </li>
        <li>
          <b>Free month form:</b> your name, business name, website, phone, email, who runs your
          Google Ads and roughly what you spend.
        </li>
      </ul>

      <h2>What is collected automatically</h2>
      <p>
        <b>When you send a form</b>, we also receive:
      </p>
      <ul>
        <li>your IP address, and the approximate location and internet provider worked out from it</li>
        <li>your browser, device, screen, language and time zone settings</li>
        <li>the pages you looked at on this site and when</li>
        <li>the website, ad or link that brought you here, including on your first visit</li>
      </ul>
      <p>
        <b>While you browse</b>, we use Google Tag Manager, Google Analytics, Google Ads tags and
        Cloudflare to count visits and see whether our advertising works. They use cookies or similar
        technology and receive your IP address and browser details. Your browser also stores a short
        note of how you first found us, which is sent to us only if you submit a form.
      </p>

      <h2>Why we use it</h2>
      <p>
        To reply to you, prepare your assessment, understand which of our advertising works, and stop
        spam. We do not sell your information.
      </p>
      <p>
        If you send us a form, we may contact you about your enquiry and our services. You can tell us
        to stop at any time.
      </p>

      <h2>Who else handles it</h2>
      <ul>
        <li>Google (analytics, advertising, and our email, where form submissions arrive)</li>
        <li>Cloudflare (delivering and protecting the site)</li>
        <li>Our hosting provider (including a saved copy of form submissions)</li>
        <li>ipwho.is (turns an IP address into an approximate location)</li>
      </ul>
      <p>Some of these are outside Australia.</p>

      <h2>Keeping and deleting it</h2>
      <p>
        We keep enquiries for up to 2 years unless you become a client, and protect them with access
        limited to our team.
      </p>
      <p>
        You can ask what we hold about you, have it corrected or have it deleted. You can block cookies
        in your browser, and Google offers an{" "}
        <a className="u" href="https://tools.google.com/dlpage/gaoptout" rel="noopener">
          opt-out add-on for Analytics
        </a>
        .
      </p>

      <h2>Contact and complaints</h2>
      <p>
        Email{" "}
        <a className="u" href="mailto:david@mindsheep.com.au">
          david@mindsheep.com.au
        </a>
        . If we don’t resolve a complaint, you can contact the Office of the Australian Information
        Commissioner at{" "}
        <a className="u" href="https://www.oaic.gov.au" rel="noopener">
          oaic.gov.au
        </a>
        .
      </p>
    </LegalPage>
  );
}
