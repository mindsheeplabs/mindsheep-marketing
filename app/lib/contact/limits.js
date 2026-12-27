/**
 * Counts kept in memory: enough for one small server, and gone at a restart.
 * They stop one visitor, or a flood, from filling the inbox or the disk.
 */
const HOUR = 3_600_000;
const PER_VISITOR = 5;
const EVERYONE = 30;

const counts = (globalThis.__contactCounts ??= { visitors: new Map(), all: [] });

const recent = (times, now) => times.filter((t) => now - t < HOUR);

/** Every attempt counts, so guessing at the form is limited too. */
export function visitorAllowed(visitor, now = Date.now()) {
  if (counts.visitors.size > 2000) {
    for (const [k, v] of counts.visitors) if (!recent(v, now).length) counts.visitors.delete(k);
    if (counts.visitors.size > 10_000) counts.visitors.clear();
  }
  const times = recent(counts.visitors.get(visitor) ?? [], now);
  if (times.length >= PER_VISITOR) return false;
  counts.visitors.set(visitor, [...times, now]);
  return true;
}

/** Only complete enquiries count, so junk can't use up everyone's share. */
export function everyoneAllowed(now = Date.now()) {
  counts.all = recent(counts.all, now);
  if (counts.all.length >= EVERYONE) return false;
  counts.all.push(now);
  return true;
}
