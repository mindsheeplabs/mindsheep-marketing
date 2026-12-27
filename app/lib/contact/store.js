import { randomUUID } from "node:crypto";
import { mkdir, open, readdir, readFile, rename, stat, unlink } from "node:fs/promises";
import path from "node:path";
import { KEEP_SENT_DAYS } from "./form";

/**
 * Enquiries are kept as one small file each, in a folder that outlives the
 * container (CONTACT_DATA_DIR, a mounted volume):
 *   pending/  saved, not emailed yet
 *   sent/     saved and emailed, without `extra`, which the email holds
 */
export const MAX_STORED = 5000;
const FILE = /^[0-9TZ-]+_[0-9a-f-]{36}\.json$/;

/**
 * The folder to save in, or an error if saving there wouldn't last. In
 * production the folder must be on a different device from the container's own
 * disk, because that disk is thrown away at every release.
 */
async function root() {
  const dir = process.env.CONTACT_DATA_DIR;
  if (!dir) throw new Error("storage_not_configured");
  const local =
    process.env.NODE_ENV !== "production" || process.env.CONTACT_ALLOW_LOCAL_DISK === "1";
  // Not created here when missing: a missing folder means the volume isn't mounted.
  const [own, base] = await Promise.all([stat(dir), stat("/")]);
  if (!local && own.dev === base.dev) throw new Error("storage_not_lasting");
  await mkdir(path.join(dir, "pending"), { recursive: true, mode: 0o700 });
  await mkdir(path.join(dir, "sent"), { recursive: true, mode: 0o700 });
  return dir;
}

const fileName = (m) => `${m.receivedAt.replace(/[:.]/g, "-")}_${m.id}.json`;

/** Written in full and flushed to disk before it appears under its real name. */
async function write(dir, folder, m) {
  const target = path.join(dir, folder, fileName(m));
  const temp = path.join(dir, `${m.id}.${randomUUID()}.tmp`);
  try {
    const file = await open(temp, "wx", 0o600);
    try {
      await file.writeFile(JSON.stringify(m, null, 2), "utf8");
      await file.sync();
    } finally {
      await file.close();
    }
    await rename(temp, target);
  } catch (err) {
    await unlink(temp).catch(() => {});
    throw err;
  }
  // Flush the folder entry too. Windows (local tests only) can't do this.
  if (process.platform !== "win32") {
    const folderHandle = await open(path.join(dir, folder), "r");
    try {
      await folderHandle.sync();
    } finally {
      await folderHandle.close();
    }
  }
}

const list = async (dir, folder) =>
  (await readdir(path.join(dir, folder))).filter((f) => FILE.test(f)).sort();

export async function countStored() {
  const dir = await root();
  return (await list(dir, "pending")).length + (await list(dir, "sent")).length;
}

/** Resolves only once the enquiry is safely on disk. */
export async function saveEnquiry({ lead, extra }) {
  const dir = await root();
  if ((await countStored()) >= MAX_STORED) throw new Error("storage_full");
  const m = {
    id: randomUUID(),
    receivedAt: new Date().toISOString(),
    lead,
    extra,
    attempts: 0,
    lastAttemptAt: null,
    alertedAt: null,
    emailedAt: null,
  };
  await write(dir, "pending", m);
  return m;
}

export async function listPending() {
  const dir = await root();
  const out = [];
  for (const f of await list(dir, "pending")) {
    try {
      out.push(JSON.parse(await readFile(path.join(dir, "pending", f), "utf8")));
    } catch {
      // Emailed by another request in the meantime, or unreadable: leave it.
    }
  }
  return out;
}

export async function updatePending(m) {
  await write(await root(), "pending", m);
}

export async function markSent({ extra: _emailed, ...m }) {
  const dir = await root();
  await write(dir, "sent", m);
  await unlink(path.join(dir, "pending", fileName(m))).catch(() => {});
}

/** Deletes emailed copies after KEEP_SENT_DAYS (null: never). Unsent ones are never deleted. */
export async function deleteOldSent(now = Date.now()) {
  if (!KEEP_SENT_DAYS) return;
  const dir = await root();
  const cutoff = new Date(now - KEEP_SENT_DAYS * 86_400_000).toISOString().replace(/[:.]/g, "-");
  for (const f of await list(dir, "sent")) {
    if (f >= cutoff) break;
    await unlink(path.join(dir, "sent", f));
  }
}

/** Tries a real write, so a folder this user can't write to is caught as well. */
export async function storageProblem() {
  try {
    const probe = path.join(await root(), `${randomUUID()}.tmp`);
    await (await open(probe, "wx", 0o600)).close();
    await unlink(probe);
    return null;
  } catch (err) {
    return errorCode(err);
  }
}

/** A short code that is safe to log: never a message, which could carry someone's text. */
export function errorCode(err) {
  if (err instanceof Error) {
    if (typeof err.code === "string") return err.code;
    if (/^[a-z0-9_]{3,40}$/.test(err.message)) return err.message;
    return err.name;
  }
  return "unknown";
}
