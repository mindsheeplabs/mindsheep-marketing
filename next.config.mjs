/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  // Optimised images (case-study faces and the like) may be cached for 30 days.
  images: { minimumCacheTTL: 2592000 },
  // Long browser and Cloudflare caching for files in public/. They are not
  // content-hashed, so 30 days, not forever: a replaced file reaches everyone
  // within a month (sooner if Cloudflare is purged). /_next/static is already
  // immutable from Next itself.
  async headers() {
    const cache = [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }];
    return [
      { source: "/:path*.:ext(webp|png|jpg|jpeg|svg|ico|gif|avif|woff2|pdf)", headers: cache },
      { source: "/people/:path*", headers: cache },
      { source: "/clients/:path*", headers: cache },
    ];
  },
  async redirects() {
    return [
      // The Appointment Engine offer no longer lives on this site.
      { source: "/appointment-engine", destination: "/", permanent: true },
      // The five AI services became three. Old links land on the closest page.
      { source: "/services/ai-google-ads", destination: "/services/smarter-google-ads", permanent: true },
      { source: "/services/ai-seo", destination: "/services/ai-search-visibility", permanent: true },
      { source: "/services/ai-websites", destination: "/services/ai-design-websites", permanent: true },
      { source: "/services/ai-social-content", destination: "/services/ai-design-websites", permanent: true },
      { source: "/services/ai-chat-and-voice", destination: "/services", permanent: true },
    ];
  },
};

export default nextConfig;
