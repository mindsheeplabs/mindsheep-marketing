import TurndownService from "turndown";

/**
 * Page HTML to Markdown for AI agents. Takes the live page's own HTML, so the
 * words can never drift from the page. Keeps the title, description and the
 * <main> content (headings, paragraphs, lists, links, quotes, FAQ answers);
 * drops menus, scripts, styles, images, forms and the booking dialog.
 */
const DROP = ["script", "style", "noscript", "svg", "img", "picture", "video", "iframe", "form", "dialog", "button", "input", "select", "textarea", "nav", "footer"];

const td = new TurndownService({ headingStyle: "atx", bulletListMarker: "-", codeBlockStyle: "fenced", emDelimiter: "*" });
// Turndown's built-in rules (images included) outrank remove(), so drop these with a rule.
td.addRule("drop", { filter: DROP, replacement: () => "" });
// Collapsed FAQ answers (<details>) read as a question and an answer.
td.addRule("details", {
  filter: "details",
  replacement: (content) => `\n\n${content.trim()}\n\n`,
});
td.addRule("summary", {
  filter: "summary",
  replacement: (content) => `\n\n**${content.trim()}**\n\n`,
});
// A link wrapped around a whole card (headings, paragraphs) reads as the card's
// content followed by one plain link, not one long tangled link.
td.addRule("blockLink", {
  filter: (node) => node.nodeName === "A" && !!node.querySelector("h1,h2,h3,h4,h5,h6,p,div,ul,ol"),
  replacement: (content, node) => `\n\n${content.trim()}\n\n[Read more](${node.getAttribute("href") || ""})\n\n`,
});
// A quote's attribution on its own line, under the quote.
td.addRule("cite", {
  filter: "cite",
  replacement: (content) => `\n\n*${content.trim()}*`,
});

const decode = (s = "") =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");

function pick(html, re) {
  const m = html.match(re);
  return m ? decode(m[1].trim()) : "";
}

// Links: absolute, so they work outside the site; in-page anchors point at the page.
function absolutise(md, url) {
  const origin = new URL(url).origin;
  return md.replace(/\]\((#[^)]*|\/[^)]*)\)/g, (_, href) => `](${href.startsWith("#") ? url + href : origin + href})`);
}

export function htmlToMarkdown(html, url) {
  const title = pick(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
  const description = pick(html, /<meta[^>]+name="description"[^>]+content="([^"]*)"/i);
  const main = (html.match(/<main[^>]*>([\s\S]*?)<\/main>/i) || [, html])[1]
    // Neighbouring inline elements would otherwise run together ("working?First month free.").
    .replace(/<\/(span|a|b|strong|em)>\s*<(span|a|b|strong|em)\b/gi, "</$1> <$2");
  const body = absolutise(td.turndown(main), url)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  const front = ["---", `title: ${JSON.stringify(title)}`, description ? `description: ${JSON.stringify(description)}` : null, `url: ${url}`, "---"]
    .filter(Boolean)
    .join("\n");
  return `${front}\n\n${body}\n`;
}

/** The page's own HTML, fetched from this same server (not through Cloudflare). */
export async function ownHtml(path) {
  const base = `http://${process.env.HOSTNAME || "127.0.0.1"}:${process.env.PORT || 3000}`;
  const res = await fetch(base + path, { headers: { accept: "text/html" }, cache: "no-store", signal: AbortSignal.timeout(10_000) });
  return { status: res.status, html: res.ok ? await res.text() : "" };
}
