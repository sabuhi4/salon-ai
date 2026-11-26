import { STOP_LINE } from "@/lib/salon";

// Texts the owner sends on purpose (features 13-14), plus the rules that keep them safe.
// visit_check: "How was your visit?" (feature 16); a happy reply then gets a review_ask with the link.
export type OutreachKind = "review_ask" | "win_back" | "visit_check";
// owner_reply: a text the owner typed in the inbox (feature 15).
export type MessageKind = "chat" | "owner_reply" | OutreachKind;

export type OutreachRow = Readonly<{
  direction: "in" | "out" | "owner";
  body: string;
  kind: MessageKind;
  created_at: string;
}>;

export const RESEND_DAYS = 90;
const DAY_MS = 24 * 60 * 60 * 1000;

// Same keyword lists Twilio uses; the SMS webhook ignores these texts.
const OPT_OUT = new Set(["STOP", "STOPALL", "UNSUBSCRIBE", "CANCEL", "END", "QUIT", "OPTOUT", "REVOKE"]);
const OPT_IN = new Set(["START", "UNSTOP", "YES"]);

export const visitCheckText = (salonName: string): string =>
  `Hi from ${salonName}! Thanks for your visit. How did it go? Just reply to this text. ${STOP_LINE}`;

export const happyReplyText = (salonName: string, reviewUrl: string): string =>
  `So glad you enjoyed it! A quick review helps ${salonName} a lot: ${reviewUrl}`;

export const unhappyReplyText = (salonName: string): string =>
  `We're sorry to hear that. The owner of ${salonName} will text you soon to make it right.`;

export const VISIT_CHECK_HOURS = 72;

// True when the client's latest text from us is a visit check from the last 3 days and they have
// not answered it yet, so this message is their answer.
export const isVisitCheckAnswer = (rows: readonly OutreachRow[], now: Date): boolean => {
  const latest = [...rows]
    .filter((r) => r.direction !== "owner")
    .sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
  if (!latest || latest.direction !== "out" || latest.kind !== "visit_check") return false;
  return now.getTime() - new Date(latest.created_at).getTime() < VISIT_CHECK_HOURS * 60 * 60 * 1000;
};

// The client's latest opt-out or opt-in keyword decides; no keyword means not opted out.
export const isOptedOut = (rows: readonly OutreachRow[]): boolean => {
  const last = [...rows]
    .filter((r) => r.direction === "in")
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((r) => r.body.trim().toUpperCase())
    .find((word) => OPT_OUT.has(word) || OPT_IN.has(word));
  return last !== undefined && OPT_OUT.has(last);
};

export const OWNER_REPLY_MAX = 480;

// A visit check also counts earlier review asks, so a client is not asked twice in 90 days.
const sameKind = (kind: OutreachKind, rowKind: MessageKind): boolean =>
  rowKind === kind || (kind === "visit_check" && rowKind === "review_ask");

export const lastSentAt = (rows: readonly OutreachRow[], kind: OutreachKind): string | null =>
  rows
    .filter((r) => r.direction === "out" && sameKind(kind, r.kind))
    .reduce<string | null>((latest, r) => (latest === null || r.created_at > latest ? r.created_at : latest), null);

export type OutreachStatus =
  | { state: "ready" }
  | { state: "no-link" }
  | { state: "opted-out" }
  | { state: "sent-recently"; sentAt: string };

// One rule for the button and the server action, so they never disagree.
// `requiredLink` is the review link for review asks; win-back texts need no link.
export const outreachStatus = (
  rows: readonly OutreachRow[],
  kind: OutreachKind,
  now: Date,
  requiredLink?: string,
): OutreachStatus => {
  if (requiredLink !== undefined && !requiredLink) return { state: "no-link" };
  if (isOptedOut(rows)) return { state: "opted-out" };
  const sentAt = lastSentAt(rows, kind);
  if (sentAt && now.getTime() - new Date(sentAt).getTime() < RESEND_DAYS * DAY_MS) {
    return { state: "sent-recently", sentAt };
  }
  return { state: "ready" };
};

export const winBackText = (salonName: string, bookingUrl: string): string =>
  `Hi from ${salonName}! We'd love to see you again. ` +
  (bookingUrl ? `Book here: ${bookingUrl} or reply to this text. ` : "Reply to this text to book. ") +
  STOP_LINE;

// A client is "quiet" after 6 weeks with no text either way; older than 12 months is too old to text.
export const WIN_BACK_AFTER_DAYS = 42;
export const WIN_BACK_WINDOW_DAYS = 365;

export const lastContactAt = (rows: readonly OutreachRow[]): string | null =>
  rows
    .filter((r) => r.direction !== "owner")
    .reduce<string | null>((latest, r) => (latest === null || r.created_at > latest ? r.created_at : latest), null);

export const isQuiet = (rows: readonly OutreachRow[], now: Date): boolean => {
  const last = lastContactAt(rows);
  if (!last) return false;
  const age = now.getTime() - new Date(last).getTime();
  return age >= WIN_BACK_AFTER_DAYS * DAY_MS && age < WIN_BACK_WINDOW_DAYS * DAY_MS;
};

export type WinBackClient = Readonly<{ clientPhone: string; lastAt: string }>;

// Quiet clients who can get a come-back text now, most recent first.
export const winBackList = (
  rows: readonly (OutreachRow & { client_phone: string })[],
  now: Date,
  skipPhone: string,
): WinBackClient[] => {
  const byClient = rows.reduce((map, r) => {
    if (r.client_phone !== skipPhone) map.set(r.client_phone, [...(map.get(r.client_phone) ?? []), r]);
    return map;
  }, new Map<string, OutreachRow[]>());
  return [...byClient.entries()]
    .filter(([, list]) => isQuiet(list, now) && outreachStatus(list, "win_back", now).state === "ready")
    .map(([clientPhone, list]) => ({ clientPhone, lastAt: lastContactAt(list) ?? "" }))
    .sort((a, b) => b.lastAt.localeCompare(a.lastAt));
};

// "Nov 3"
export const shortDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric" });
