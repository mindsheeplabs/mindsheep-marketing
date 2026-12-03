import HomeView from "./components/HomeView";
import { metaFor } from "./lib/content";

const DEFAULT_METADATA = {
  title: { absolute: "Mindsheep Marketing Australia | We put AI to work in your marketing." },
  description:
    "More leads, less spend. Smarter AI Google Ads, AI search and visibility, and AI design and websites, so the same budget buys you more and the work lands faster. Perth based, Australia wide.",
  alternates: { canonical: "/" },
};

// Title, description and og image can be overridden from content/meta.json.
export const metadata = metaFor("/", DEFAULT_METADATA);

// Which homepage is live: "current", or "a" / "b" / "c" (see HomeView).
const HOME_VARIANT = "current";

export default function Home() {
  return <HomeView variant={HOME_VARIANT} />;
}
