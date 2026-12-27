import { after } from "next/server";
import { alertFlood, alertSaveFailed, deliver } from "../../lib/contact/deliver";
import { MAX_BODY_BYTES, readEnquiry } from "../../lib/contact/form";
import { everyoneAllowed, visitorAllowed } from "../../lib/contact/limits";
import { clientIp } from "../../lib/contact/request";
import { errorCode, saveEnquiry } from "../../lib/contact/store";

const reply = (status, error) =>
  Response.json(error ? { error } : { success: true }, { status, headers: { "Cache-Control": "no-store" } });

/** Stops reading as soon as the body is too big, whatever its headers claim. */
async function readBody(req) {
  if (!req.body) return "";
  const reader = req.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(chunks).toString("utf8");
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
}

/**
 * Answers success only when the enquiry is on disk. The email goes after the
 * answer, because a saved enquiry is retried until it is emailed.
 */
export async function POST(req) {
  try {
    // Only this site's own pages: a form on another site can't send JSON here.
    const site = req.headers.get("sec-fetch-site");
    if (site && site !== "same-origin") return reply(403, "not_allowed");
    if (!/^application\/json\b/i.test(req.headers.get("content-type") ?? "")) return reply(415, "not_allowed");
    if (!visitorAllowed(clientIp(req.headers) || "unknown")) return reply(429, "too_many");

    const text = await readBody(req);
    if (text === null) return reply(413, "too_long");
    let raw;
    try {
      raw = JSON.parse(text);
    } catch {
      return reply(400, "invalid");
    }
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return reply(400, "invalid");
    const enquiry = readEnquiry(raw, req.headers);
    if (!enquiry) return reply(400, "invalid");

    if (!everyoneAllowed()) {
      after(alertFlood);
      return reply(429, "too_many");
    }

    let saved;
    try {
      saved = await saveEnquiry(enquiry);
    } catch (err) {
      const code = errorCode(err);
      console.error(`[contact] not saved: ${code}`);
      after(() => alertSaveFailed(code));
      return reply(503, "not_saved");
    }
    console.log(`[contact] ${saved.id} saved`);
    after(() => deliver(saved));
    return reply(200);
  } catch (err) {
    console.error(`[contact] failed: ${errorCode(err)}`);
    return reply(500, "failed");
  }
}
