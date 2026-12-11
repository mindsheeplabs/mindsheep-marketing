import { htmlToMarkdown, ownHtml } from "../../lib/markdown";

/**
 * The Markdown version of a page, reached only through proxy.js when a
 * request's Accept header asks for text/markdown. A direct visit without that
 * header gets a 404, so there is no second public copy of the site.
 */
export const dynamic = "force-dynamic";

const SITE = "https://mindsheep.com.au";

function md(body, status = 200) {
  return new Response(body, {
    status,
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      vary: "Accept",
      "cache-control": "public, max-age=600",
      "x-robots-tag": "noindex",
    },
  });
}

export async function GET(req, { params }) {
  const accept = req.headers.get("accept") || "";
  if (!accept.toLowerCase().includes("text/markdown")) return new Response("Not found", { status: 404 });
  const { path = [] } = await params;
  const pagePath = "/" + path.map(encodeURIComponent).join("/");
  try {
    const { status, html } = await ownHtml(pagePath);
    if (status !== 200) return md(`# Not found\n\nThere is no page at ${SITE}${pagePath}.\n`, 404);
    return md(htmlToMarkdown(html, SITE + pagePath));
  } catch (err) {
    console.error("[markdown] failed for", pagePath, err instanceof Error ? err.message : err);
    return md(`# Unavailable\n\nThis page could not be converted just now. The HTML version is at ${SITE}${pagePath}.\n`, 503);
  }
}
