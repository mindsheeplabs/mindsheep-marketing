import { NextResponse } from "next/server";

/**
 * Markdown for AI agents (Dec 2026). A page request whose Accept header asks
 * for text/markdown is rewritten to app/md, which converts that same page's
 * live HTML to Markdown. Triggered by Accept only, never by user agent, so
 * curl, screen-reader tools and AI agents all get the same thing. Everything
 * else passes straight through: browsers and Google get the normal pages.
 *
 * Cloudflare's "Cache pages" rule skips the cache for these requests (its
 * Free-plan cache ignores Vary: Accept).
 */
export function proxy(req) {
  const accept = req.headers.get("accept") || "";
  if (!accept.toLowerCase().includes("text/markdown")) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = `/md${req.nextUrl.pathname === "/" ? "" : req.nextUrl.pathname}`;
  return NextResponse.rewrite(url);
}

// Pages only: not the API, Next's own files, the converter itself, or any file with an extension.
export const config = { matcher: ["/((?!api/|_next/|md/|md$|.*\\.[a-z0-9]+$).*)"] };
