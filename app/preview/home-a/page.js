import HomeView from "../../components/HomeView";

// Preview only, for David to choose a homepage. Not linked, not indexed.
// Remove app/preview once a variant is chosen.
export const metadata = { title: "Option A: offer band (preview)", robots: { index: false, follow: false } };

export default function Preview() {
  return <HomeView variant="a" />;
}
