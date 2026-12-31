// The enquiry forms, end to end against the built server, with stand-ins for
// Google's mail relay and the alerts. Run: npm run build && npm run test:contact
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import net from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, describe, test } from "node:test";
import { pathToFileURL } from "node:url";
import { SMTPServer } from "smtp-server";

const SECRET = "FAKE-TEST-WORDS-do-not-log";
const WORDS = "business";
const good = {
  name: "Test Person",
  email: "fake.visitor@example.com",
  business: `This is a fake test message.\n${SECRET} <b>x</b>`,
  budget: "5k-15k",
  meta: { page: "https://mindsheep.com.au/contact?utm_source=test", first: { utm_source: "test" }, device: {}, session: { pages: [{ p: "/", t: "2026-01-01T00:00:00.000Z" }] } },
};
const standIn = pathToFileURL(path.resolve("test/stand-in.mjs")).href;
let nextPort = 3210;

// Whatever a failed test left running is stopped at the end.
const cleanups = new Set();
after(() => cleanups.forEach((f) => f()));

// A certificate in the relay's name that only the test server's process trusts.
const certs = mkdtempSync(path.join(tmpdir(), "contact-cert-"));
execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-keyout", "key.pem", "-out", "cert.pem",
  "-subj", "//CN=smtp-relay.gmail.com".slice(process.platform === "win32" ? 0 : 1), "-addext", "subjectAltName=DNS:smtp-relay.gmail.com"], { cwd: certs, stdio: "ignore" });
const cert = path.join(certs, "cert.pem");
const decode = (raw) => raw.replace(/=\r\n/g, "").replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));

/** mode: ok, refuse, hang (never answers) or notls (doesn't offer encryption) */
async function relay(mode) {
  const mails = [];
  const server = mode === "hang" ? net.createServer(() => {}) : new SMTPServer({
    key: readFileSync(path.join(certs, "key.pem")), cert: readFileSync(cert),
    authOptional: true, disableReverseLookup: true, disabledCommands: mode === "notls" ? ["AUTH", "STARTTLS"] : ["AUTH"],
    onRcptTo: (a, _s, cb) => cb(mode === "refuse" ? Object.assign(new Error(`relay denied for ${good.email} ${SECRET}`), { responseCode: 550 }) : null),
    onData(stream, session, cb) {
      let raw = "";
      stream.on("data", (d) => (raw += d));
      stream.on("end", () => { mails.push({ raw, secure: session.secure, hello: session.hostNameAppearsAs, from: session.envelope.mailFrom.address, to: session.envelope.rcptTo.map((r) => r.address) }); cb(); });
    },
  });
  server.on("error", () => {});
  const raw = server.server ?? server;
  const sockets = new Set();
  raw.on("connection", (k) => { sockets.add(k); k.on("error", () => {}); });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { mails, port: raw.address().port, close: () => { server.close(); sockets.forEach((k) => k.destroy()); } };
}

async function start({ relay: mode = "ok", ...env } = {}, dir = mkdtempSync(path.join(tmpdir(), "contact-"))) {
  const smtp = await relay(mode);
  const port = nextPort++;
  const data = path.join(dir, "data");
  mkdirSync(data, { recursive: true });
  const callsFile = path.join(dir, `calls-${port}`);
  let logs = "";
  const child = spawn(process.execPath, ["--import", standIn, ".next/standalone/server.js"], {
    env: {
      PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, TEMP: process.env.TEMP,
      NODE_ENV: "production", PORT: String(port), HOSTNAME: "127.0.0.1", STANDIN_LOG: callsFile,
      CONTACT_DATA_DIR: data, CONTACT_ALLOW_LOCAL_DISK: "1", STANDIN_SMTP_PORT: String(smtp.port), NODE_EXTRA_CA_CERTS: cert,
      CONTACT_FROM: "website@example.com", CONTACT_TO: "owner@example.net",
      CONTACT_ALERT_URL: "https://alerts.test/v1/notify", CONTACT_ALERT_KEY: "test-not-a-key", ...env,
    },
  });
  cleanups.add(() => { child.kill(); smtp.close(); });
  child.stdout.on("data", (d) => (logs += d));
  child.stderr.on("data", (d) => (logs += d));
  await until(() => logs.includes("Ready"), "server start").catch((e) => { throw new Error(`${e.message}\n${logs}`); });
  const files = (f) => (existsSync(path.join(data, f)) ? readdirSync(path.join(data, f)) : []);
  return {
    clock: (hours) => writeFileSync(`${callsFile}.hours`, String(hours)),
    dir, data, files, mails: smtp.mails, logs: () => logs,
    read: (f) => JSON.parse(readFileSync(path.join(data, f, files(f)[0]), "utf8")),
    alerts: () => (existsSync(callsFile) ? readFileSync(callsFile, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : []),
    post: (body, headers = {}) =>
      fetch(`http://127.0.0.1:${port}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "cf-connecting-ip": `203.0.113.${Math.floor(Math.random() * 1e9)}`, ...headers },
        body: typeof body === "string" ? body : JSON.stringify(body),
      }),
    stop: () => new Promise((r) => { smtp.close(); child.once("exit", r); child.kill(); }),
  };
}
async function until(fn, what) {
  for (let i = 0; i < 600; i++) { if (fn()) return; await new Promise((r) => setTimeout(r, 100)); }
  throw new Error(`timed out: ${what}`);
}
const noWords = (s) => {
  for (const t of [SECRET, good.email, good.name]) {
    assert(!s.logs().includes(t), `"${t}" is in the logs`);
    assert(!JSON.stringify(s.alerts()).includes(t), `"${t}" is in an alert`);
  }
};
const emailed = (s) => until(() => s.files("sent").length === 1 && !s.files("pending").length, "emailed");

describe("enquiry forms", { concurrency: 3 }, () => {
  test("a good enquiry is saved and emailed once", async () => {
    const s = await start();
    const r = await s.post(good);
    assert.equal(r.status, 200);
    assert.deepEqual(await r.json(), { success: true });
    await emailed(s);
    assert.equal(s.read("sent").lead[WORDS], good[WORDS]);
    assert.equal(s.mails.length, 1);
    const [mail] = s.mails;
    assert.equal(mail.secure, true);
    assert.equal(mail.hello, "example.com");
    assert.equal(mail.from, "website@example.com");
    assert.deepEqual(mail.to, ["owner@example.net"]);
    assert.match(mail.raw, /^Reply-To: fake\.visitor@example\.com\r$/m);
    assert(mail.raw.includes(`<contact-${s.read("sent").id}@example.com>`));
    const text = decode(mail.raw);
    assert(text.includes(SECRET));
    assert(text.includes("&lt;b&gt;x&lt;/b&gt;") && !text.includes("<b>x</b>"), "typed HTML must not act as HTML");
    assert.equal(s.alerts().length, 0);
    noWords(s);
    await s.stop();
  });

  test("the email has the visitor details, and the saved copy drops them once sent", async () => {
    const s = await start();
    assert.equal((await s.post(good, { "cf-connecting-ip": "203.0.113.9", cookie: "private-cookie=1" })).status, 200);
    await emailed(s);
    const text = decode(s.mails[0].raw);
    for (const t of ["203.0.113.9", "Testville", "$5,000 to $15,000"]) assert(text.includes(t), t);
    assert(!text.includes("private-cookie"));
    const saved = readFileSync(path.join(s.data, "sent", s.files("sent")[0]), "utf8");
    assert(!saved.includes("203.0.113.9") && !saved.includes("Testville"));
    await s.stop();
  });

  test("the free Google Ads month form, and odd visitor details, still arrive", async () => {
    const s = await start();
    const offer = { ...good, offer: "free-google-ads-month", offerFields: { business: "Fake Co", website: "example.com", phone: "0000", adSpend: "Not sure", runsAds: "Me" } };
    assert.equal((await s.post(offer)).status, 200);
    await emailed(s);
    assert(decode(s.mails[0].raw).includes("FREE MONTH New lead"));
    assert(decode(s.mails[0].raw).includes("Fake Co"));
    assert.equal((await s.post({ ...good, meta: { session: { pages: "not a list" } } })).status, 200);
    await until(() => s.mails.length === 2, "second email");
    assert(decode(s.mails[1].raw).includes(SECRET));
    await s.stop();
  });


  test("email down: the enquiry is kept, an alert is raised, and it goes later", async () => {
    const s = await start({ relay: "refuse" });
    assert.equal((await s.post(good)).status, 200);
    await until(() => s.alerts().length === 1 && s.read("pending").alertedAt, "alert");
    assert.equal(s.alerts()[0].body.priority, "normal");
    assert.equal(s.read("pending").lead[WORDS], good[WORDS]);
    assert.equal(s.files("sent").length, 0);
    noWords(s);
    await s.stop();
    // Make the retry due, as if the wait had passed, then start a new release on the same volume.
    const f = path.join(s.data, "pending", s.files("pending")[0]);
    writeFileSync(f, JSON.stringify({ ...JSON.parse(readFileSync(f, "utf8")), lastAttemptAt: "2026-01-01T00:00:00.000Z" }));
    const s2 = await start({ CONTACT_FIRST_SWEEP_MS: "200" }, s.dir);
    await emailed(s2);
    assert(decode(s2.mails[0].raw).includes(SECRET));
    noWords(s2);
    await s2.stop();
  });

  for (const [what, env, code] of [
    ["never answers", { relay: "hang" }, /not emailed: smtp_(timeout|etimedout)/],
    ["doesn't offer encryption", { relay: "notls" }, /not emailed: smtp_e[a-z]+/],
    ["can't prove it is Google's", { NODE_EXTRA_CA_CERTS: "" }, /not emailed: smtp_e[a-z]+/],
  ]) {
    test(`the relay ${what}: nothing is sent, the enquiry is kept, an alert is raised`, async () => {
      const s = await start(env);
      assert.equal((await s.post(good)).status, 200);
      await until(() => s.alerts().length === 1 && code.test(s.logs()), "alert and log line");
      assert.equal(s.alerts()[0].body.priority, "normal");
      assert.equal(s.mails.length, 0);
      assert.equal(s.files("pending").length, 1);
      noWords(s);
      await s.stop();
    });
  }

  for (const [what, env, code] of [
    ["no folder set", { CONTACT_DATA_DIR: "" }, "storage_not_configured"],
    ["volume not mounted", { CONTACT_DATA_DIR: "/no-such-folder-contact" }, "ENOENT"],
    ["folder on the container's own disk", { CONTACT_ALLOW_LOCAL_DISK: "", CONTACT_DATA_DIR: "/Windows/Temp" }, "storage_not_lasting"],
  ]) {
    test(`can't save (${what}): the visitor is told, and an alert is raised`, { skip: code === "storage_not_lasting" && process.platform !== "win32" }, async () => {
      const s = await start(env);
      assert.equal((await s.post(good)).status, 503);
      await until(() => s.alerts().length === 1 && s.logs().includes(code), "alert and log line");
      assert.equal(s.alerts()[0].body.priority, "urgent");
      assert.equal(s.mails.length, 0);
      noWords(s);
      await s.stop();
    });
  }

  test("settings missing or unsafe: kept, not sent", async () => {
    for (const env of [{ CONTACT_FROM: "" }, { CONTACT_TO: "" }, { CONTACT_FROM: "Owner@example.net" }]) {
      const s = await start(env);
      assert.equal((await s.post(good)).status, 200);
      await until(() => s.alerts().length === 1, "alert");
      assert.equal(s.alerts()[0].body.priority, "normal");
      assert.equal(s.mails.length, 0);
      assert.equal(s.files("pending").length, 1);
      await s.stop();
    }
  });

  test("bad input is refused and nothing is saved", async () => {
    const s = await start();
    const cases = [
      [{ ...good, email: "nope" }, 400], [{ ...good, email: "a@b.com, c@d.com" }, 400], [{ ...good, [WORDS]: "  " }, 400],
      [{ ...good, [WORDS]: "x".repeat(10_001) }, 400], [{ ...good, name: { a: 1 } }, 400],
      ["not json", 400], ["null", 400], ["[]", 400], [{ ...good, [WORDS]: "x".repeat(130_000) }, 413],
    ];
    for (const [b, status] of cases) assert.equal((await s.post(b)).status, status, JSON.stringify(b).slice(0, 80));
    assert.equal((await s.post(good, { "sec-fetch-site": "cross-site" })).status, 403);
    assert.equal((await s.post("name=x", { "Content-Type": "application/x-www-form-urlencoded" })).status, 415);
    assert.equal(s.files("pending").length + s.files("sent").length, 0);
    // Line breaks in a name can't add email headers.
    assert.equal((await s.post({ ...good, name: "A\r\nBcc: x@example.com" })).status, 200);
    await until(() => s.mails.length === 1, "email");
    assert(!/^Bcc:/im.test(s.mails[0].raw));
    assert.deepEqual(s.mails[0].to, ["owner@example.net"]);
    await s.stop();
  });

  test("floods are limited: 5 an hour each, 30 an hour in total", async () => {
    const s = await start();
    const same = { "cf-connecting-ip": "203.0.113.7" };
    for (let i = 0; i < 5; i++) assert.equal((await s.post(good, same)).status, 200);
    assert.equal((await s.post(good, same)).status, 429);
    for (let i = 0; i < 25; i++) assert.equal((await s.post(good)).status, 200);
    assert.equal((await s.post(good)).status, 429);
    await until(() => s.alerts().length === 1 && s.files("sent").length === 30, "flood alert");
    assert.equal(s.alerts()[0].body.priority, "normal");
    noWords(s);
    // Floods again: no second alert within three hours, one after that.
    for (const [hours, alerts] of [[2, 1], [5, 2]]) {
      s.clock(hours);
      for (let i = 0; i < 30; i++) assert.equal((await s.post(good)).status, 200);
      assert.equal((await s.post(good)).status, 429);
      await new Promise((r) => setTimeout(r, 500));
      assert.equal(s.alerts().length, alerts);
    }
    await s.stop();
  });

  test("emailed copies go after 2 years; unsent ones never do", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "contact-"));
    const id = "00000000-0000-4000-8000-00000000000";
    const daysAgo = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
    for (const [f, n, day] of [["sent", 1, daysAgo(731)], ["sent", 2, daysAgo(700)], ["pending", 3, "2020-01-01"]]) {
      mkdirSync(path.join(dir, "data", f), { recursive: true });
      writeFileSync(path.join(dir, "data", f, `${day}T00-00-00-000Z_${id}${n}.json`),
        JSON.stringify({ lead: good, id: id + n, receivedAt: `${day}T00:00:00.000Z`, attempts: 1, lastAttemptAt: new Date().toISOString(), alertedAt: "x", emailedAt: null }));
    }
    const s = await start({ CONTACT_FIRST_SWEEP_MS: "200" }, dir);
    await new Promise((r) => setTimeout(r, 3000));
    assert.deepEqual(s.files("sent").map((f) => f.at(-6)), ["2"]);
    assert.equal(s.files("pending").length, 1);
    await s.stop();
  });
});
