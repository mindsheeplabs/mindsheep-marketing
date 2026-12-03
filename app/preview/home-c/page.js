import HomeView from "../../components/HomeView";

// Preview only, for David to choose a homepage. Not linked, not indexed.
// Remove app/preview once a variant is chosen.
export const metadata = { title: "Option C: built around the offer (preview)", robots: { index: false, follow: false } };

export default function Preview() {
  return <HomeView variant="c" />;
}
