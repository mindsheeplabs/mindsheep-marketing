// Loaded before the server in tests, so nothing leaves the computer: mail for
// Google's relay goes to a local server, alerts to a file, and location
// lookups get a fixed answer.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import dns from "node:dns";
import net from "node:net";

const resolve4 = dns.resolve4;
dns.resolve4 = (host, ...rest) =>
  host === "smtp-relay.gmail.com" ? rest.at(-1)(null, ["127.0.0.1"]) : resolve4(host, ...rest);
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const [o] = Array.isArray(args[0]) ? args[0] : args;
  if (o === 587) args.splice(0, 2, Number(process.env.STANDIN_SMTP_PORT), "127.0.0.1");
  else if (o?.port === 587) Object.assign(o, { port: Number(process.env.STANDIN_SMTP_PORT), host: "127.0.0.1" });
  return connect.apply(this, args);
};

// Tests can move the server's clock forward by writing a number of hours to this file.
const now = Date.now;
const clock = `${process.env.STANDIN_LOG}.hours`;
Date.now = () => now() + (existsSync(clock) ? Number(readFileSync(clock, "utf8")) * 3_600_000 : 0);

const real = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (String(url?.url ?? url).startsWith("https://ipwho.is/")) return Response.json({ success: true, city: "Testville", country: "Australia" });
  if (!String(url?.url ?? url).startsWith("https://alerts.test/")) return real(url, init);
  const fail = process.env.STANDIN_FAIL === "alert";
  appendFileSync(process.env.STANDIN_LOG, JSON.stringify({ kind: "alert", body: JSON.parse(init.body) }) + "\n");
  return Response.json({}, { status: fail ? 500 : 200 });
};
