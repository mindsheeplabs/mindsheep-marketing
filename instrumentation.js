/**
 * Runs once when the server starts (Next.js instrumentation hook).
 *
 * Cloudflare caches every page for an hour (the "Cache pages" rule on the
 * mindsheep.com.au zone). After a deploy, a cached page can still point at the
 * previous build's JavaScript chunks, which the new container no longer has.
 * So each time a new version starts, it clears the site's Cloudflare cache
 * once, after a short wait so the server is ready to answer the refills.
 *
 * Needs CF_PURGE_TOKEN (a Cloudflare token with Cache Purge on this zone) and
 * CF_ZONE_ID in the app's environment (Dokploy). Without them it does nothing,
 * which is what happens locally and in previews.
 */
const HOSTS = ["mindsheep.com.au", "www.mindsheep.com.au"];
const WAIT_MS = 20_000;

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // Enquiries: checks storage, and retries any that weren't emailed.
    const { startDelivery } = await import("./app/lib/contact/deliver");
    await startDelivery();
    clearCloudflareCache();
  }
}

function clearCloudflareCache() {
  const token = process.env.CF_PURGE_TOKEN;
  const zone = process.env.CF_ZONE_ID;
  if (!token || !zone) return;

  setTimeout(async () => {
    try {
      const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${zone}/purge_cache`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ hosts: HOSTS }),
        signal: AbortSignal.timeout(15_000),
      });
      const body = await res.json().catch(() => ({}));
      if (body.success) console.log("[cache] cleared Cloudflare cache for", HOSTS.join(", "));
      else console.error("[cache] Cloudflare purge failed:", res.status, JSON.stringify(body.errors || []));
    } catch (err) {
      console.error("[cache] Cloudflare purge failed:", err instanceof Error ? err.message : err);
    }
  }, WAIT_MS).unref?.();
}
