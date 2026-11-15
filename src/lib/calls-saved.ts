import { z } from "zod";

export const CALLS_SAVED_TIME_ZONE = "America/New_York";

export const CallsSavedRowSchema = z.object({
  direction: z.enum(["in", "out", "owner"]),
  client_phone: z.string(),
  missed_call: z.boolean(),
  created_at: z.string(),
});
export type CallsSavedRow = z.infer<typeof CallsSavedRowSchema>;

export type MonthBounds = {
  lastStart: string;
  thisStart: string;
  nextStart: string;
  label: string;
};

// Local wall-clock minus UTC, in ms, for one instant in the given time zone.
const zoneOffset = (instant: number, timeZone: string): number => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(new Date(instant));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUtc - Math.floor(instant / 1000) * 1000;
};

// UTC instant of 00:00 on the 1st of a month in the given zone. `month` is 0-based and may overflow.
const monthStart = (year: number, month: number, timeZone: string): number => {
  const guess = Date.UTC(year, month, 1);
  const first = guess - zoneOffset(guess, timeZone);
  return guess - zoneOffset(first, timeZone);
};

// Calendar month boundaries in the salon's time zone. `now` is passed in so callers and checks control the clock.
export const monthBounds = (now: Date, timeZone = CALLS_SAVED_TIME_ZONE): MonthBounds => {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "numeric" }).formatToParts(now);
  const year = Number(parts.find((p) => p.type === "year")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value) - 1;
  const iso = (ms: number) => new Date(ms).toISOString();
  const thisStart = monthStart(year, month, timeZone);
  return {
    lastStart: iso(monthStart(year, month - 1, timeZone)),
    thisStart: iso(thisStart),
    nextStart: iso(monthStart(year, month + 1, timeZone)),
    label: new Intl.DateTimeFormat("en-US", { timeZone, month: "long", year: "numeric" }).format(new Date(thisStart)),
  };
};

// Counts for rows with created_at in [from, to). Timestamps are compared as instants, not strings.
export const countCallsSaved = (rows: readonly CallsSavedRow[], from: string, to: string) => {
  const start = Date.parse(from);
  const end = Date.parse(to);
  const inRange = rows.filter((r) => {
    const t = Date.parse(r.created_at);
    return t >= start && t < end;
  });
  const missedCalls = inRange.filter((r) => r.direction === "out" && r.missed_call);

  // First missed-call time per client; a reply counts when the client texts after it.
  const firstMissed = new Map<string, number>();
  for (const r of missedCalls) {
    const t = Date.parse(r.created_at);
    const prev = firstMissed.get(r.client_phone);
    if (prev === undefined || t < prev) firstMissed.set(r.client_phone, t);
  }
  const replied = new Set<string>();
  for (const r of inRange) {
    const missedAt = firstMissed.get(r.client_phone);
    if (r.direction === "in" && missedAt !== undefined && Date.parse(r.created_at) > missedAt) replied.add(r.client_phone);
  }
  return { textedBack: missedCalls.length, replied: replied.size };
};

export const describeChange = (current: number, previous: number): string => {
  const diff = current - previous;
  if (diff === 0) return "Same as last month";
  return diff > 0 ? `+${diff} vs last month` : `${-diff} fewer vs last month`;
};
