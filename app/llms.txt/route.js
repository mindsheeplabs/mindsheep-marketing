import sitemap from "../sitemap";
import { ownHtml } from "../lib/markdown";

/**
 * /llms.txt (llmstxt.org): a short guide to the site for AI agents. Built on
 * request from the sitemap and each page's own title and description, so it
 * can't drift from the site. Cached by Cloudflare like any page.
 */
export const dynamic = "force-dynamic";

const pick = (html, re) => (html.match(re) || [, ""])[1].replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").trim();

export async function GET() {
  const pages = sitemap();
  const lines = await Promise.all(
    pages.map(async ({ url }) => {
      const path = new URL(url).pathname;
      try {
        const { html } = await ownHtml(path);
        const title = pick(html, /<title[^>]*>([\s\S]*?)<\/title>/i).replace(/\s*\|\s*Mindsheep Marketing Australia$/, "");
        const desc = pick(html, /<meta[^>]+name="description"[^>]+content="([^"]*)"/i);
        return `- [${title || path}](${url})${desc ? `: ${desc}` : ""}`;
      } catch {
        return `- [${path}](${url})`;
      }
    }),
  );
  const body = `# Mindsheep Marketing Australia

> Perth based digital marketing agency working with businesses across Australia. Google Ads, AI search visibility (Google and ChatGPT), and websites designed with AI, so the same budget buys more. Free first month of Google Ads management for new clients (they pay only their Google ad spend).

Every page on this site is available as Markdown: request it with the header \`Accept: text/markdown\`. The Markdown is converted from the live page, so it always matches what people see.

## Pages

${lines.join("\n")}

## Contact

- Book a free assessment: https://mindsheep.com.au/contact
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
