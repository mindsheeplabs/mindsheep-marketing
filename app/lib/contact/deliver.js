import { createTransport } from "nodemailer";
import { compose, enrich, recipients, SITE } from "./form";
import {
  countStored,
  deleteOldSent,
  errorCode,
  listPending,
  markSent,
  MAX_STORED,
  storageProblem,
  updatePending,
} from "./store";

/**
 * Emails saved enquiries through Google's mail relay, like our other systems,
 * and raises an alert when that fails. Nothing here logs a
 * visitor's name, address or words: only ids and short codes.
 */
const TIMEOUT_MS = 10_000;
const SWEEP_MS = 5 * 60_000;
const ALERT_GAP_MS = 15 * 60_000;
const ALARM_GAP_MS = 3 * 3_600_000;
const DAY_MS = 86_400_000;
const NEARLY_FULL = 0.8 * MAX_STORED;

const state = (globalThis.__contactDelivery ??= {
  sending: new Set(),
  lastAlert: {},
  started: false,
  storageAlerted: false,
});

/** The sender, or an error. Must be nobody's sign-in: these emails carry a stranger's words. */
function sender() {
  const from = process.env.CONTACT_FROM?.trim();
  const to = recipients();
  if (!from || !to.length) throw new Error("email_not_configured");
  if (!/^[\w.+-]+@[\w.-]+$/.test(from) || to.includes(from.toLowerCase())) {
    throw new Error("email_from_not_allowed");
  }
  return from;
}

function emailReady() {
  try {
    return Boolean(sender());
  } catch {
    return false;
  }
}

/**
 * Google's mail relay accepts our servers by their address, so there is no
 * password. It must be encrypted, and to a server that proves it is Google's.
 */
async function sendEmail(m) {
  const from = sender();
  const domain = from.split("@")[1];
  const relay = createTransport({
    host: "smtp-relay.gmail.com",
    port: 587,
    requireTLS: true,
    // Google matches the connection to our account by this name as well as by address.
    name: domain,
    connectionTimeout: TIMEOUT_MS,
    greetingTimeout: TIMEOUT_MS,
    socketTimeout: TIMEOUT_MS,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  let timer;
  try {
    const sending = relay.sendMail({
      from: { name: `${SITE} contact form`, address: from },
      to: recipients(),
      replyTo: { name: "", address: m.lead.email },
      // The same on every try, so a rare duplicate can be recognised.
      messageId: `<contact-${m.id}@${domain}>`,
      ...compose(m),
    });
    const limit = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("smtp_timeout")), TIMEOUT_MS);
    });
    await Promise.race([sending, limit]);
  } catch (err) {
    // Only codes go further: the relay's own words can contain addresses.
    const { code, responseCode } = err;
    if (typeof code !== "string") throw new Error("smtp_timeout");
    throw new Error(
      `smtp_${code.toLowerCase()}${typeof responseCode === "number" ? `_${responseCode}` : ""}`,
    );
  } finally {
    clearTimeout(timer);
    relay.close();
  }
}

/** Real faults that lose enquiries, so they ring the owner's phone like an alarm, day or night. */
const ALARMS = new Set(["save", "storage"]);

/** One alert to the owner. Never includes anything a visitor wrote. */
async function alertOwner(kind, title, body, gapMs = ALARMS.has(kind) ? ALARM_GAP_MS : ALERT_GAP_MS) {
  if (Date.now() - (state.lastAlert[kind] ?? 0) < gapMs) return false;
  const url = process.env.CONTACT_ALERT_URL;
  const key = process.env.CONTACT_ALERT_KEY;
  if (!url || !key) {
    console.error(`[contact] alert not sent (${kind}): alert_not_configured`);
    return false;
  }
  state.lastAlert[kind] = Date.now();
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ title, body, priority: ALARMS.has(kind) ? "urgent" : "normal" }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`alert_http_${res.status}`);
    return true;
  } catch (err) {
    delete state.lastAlert[kind];
    console.error(`[contact] alert not sent (${kind}): ${errorCode(err)}`);
    return false;
  }
}

export async function alertSaveFailed(code) {
  await alertOwner(
    "save",
    `${SITE}: contact form can't save messages`,
    `A visitor's message could not be saved (${code}). They were told it did not send.`,
  );
}

/** Not an alarm: a stranger could set it off on purpose, at night too. */
export async function alertFlood() {
  await alertOwner(
    "flood",
    `${SITE}: contact form is over its hourly limit`,
    "More than 30 messages in an hour. New ones are being refused, and told so, until it drops.",
    ALARM_GAP_MS,
  );
}

async function alertUnsent() {
  const waiting = (await listPending()).filter((m) => m.attempts > 0 && !m.alertedAt);
  if (!waiting.length) return;
  const n = waiting.length;
  const ok = await alertOwner(
    "email",
    `${SITE}: ${n} contact ${n === 1 ? "message" : "messages"} not emailed`,
    `Saved on the server and still being retried. Oldest: ${waiting[0].receivedAt} (UTC), reference ${waiting[0].id.slice(0, 8)}.`,
  );
  if (!ok) return;
  const alertedAt = new Date().toISOString();
  for (const m of waiting) if (!state.sending.has(m.id)) await updatePending({ ...m, alertedAt });
}

async function tryEmail(m) {
  if (state.sending.has(m.id)) return true;
  state.sending.add(m.id);
  try {
    const now = new Date().toISOString();
    try {
      await enrich(m);
      await sendEmail(m);
    } catch (err) {
      console.error(`[contact] ${m.id} not emailed: ${errorCode(err)}`);
      await updatePending({ ...m, attempts: m.attempts + 1, lastAttemptAt: now });
      return false;
    }
    await markSent({ ...m, attempts: m.attempts + 1, lastAttemptAt: now, emailedAt: now });
    console.log(`[contact] ${m.id} emailed`);
    return true;
  } finally {
    state.sending.delete(m.id);
  }
}

/** Email one saved message now; if that fails, raise an alert. Never throws. */
export async function deliver(m) {
  try {
    if (!(await tryEmail(m))) await alertUnsent();
  } catch (err) {
    console.error(`[contact] ${m.id} delivery problem: ${errorCode(err)}`);
  }
}

/** Retries wait 5 minutes, then double, up to 6 hours. */
function due(m, now) {
  if (!m.lastAttemptAt) return now - Date.parse(m.receivedAt) > 60_000;
  const wait = Math.min(SWEEP_MS * 2 ** Math.max(0, m.attempts - 1), 6 * 3_600_000);
  return now - Date.parse(m.lastAttemptAt) >= wait;
}

async function sweep() {
  try {
    const problem = await storageProblem();
    if (problem) {
      console.error(`[contact] storage: ${problem}`);
      // Once per start is enough; each refused visitor alerts as well.
      state.storageAlerted ||= await alertOwner(
        "storage",
        `${SITE}: contact form storage isn't working`,
        `The site can't save contact messages (${problem}). Visitors are being told their message did not send.`,
      );
      return;
    }
    state.storageAlerted = false;
    const now = Date.now();
    for (const m of await listPending()) if (due(m, now)) await tryEmail(m);
    await alertUnsent();
    await deleteOldSent();
    const stored = await countStored();
    if (stored >= NEARLY_FULL) {
      await alertOwner(
        "space",
        `${SITE}: contact message storage is nearly full`,
        `${stored} of ${MAX_STORED} messages stored. The form will refuse new ones at ${MAX_STORED}.`,
        DAY_MS,
      );
    }
  } catch (err) {
    console.error(`[contact] retry problem: ${errorCode(err)}`);
  }
}

/** Runs once at start-up, then every 5 minutes: checks storage and retries anything unsent. */
export async function startDelivery() {
  if (state.started) return;
  state.started = true;
  const problem = await storageProblem();
  console.log(
    `[contact] storage: ${problem ?? "ok"}; email: ${emailReady() ? "set" : "not set"}; ` +
      `alerts: ${process.env.CONTACT_ALERT_URL && process.env.CONTACT_ALERT_KEY ? "set" : "not set"}`,
  );
  const first = Number(process.env.CONTACT_FIRST_SWEEP_MS) || 30_000;
  setTimeout(sweep, first).unref();
  setInterval(sweep, SWEEP_MS).unref();
}
