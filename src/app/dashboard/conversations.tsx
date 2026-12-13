import { Bell, ChevronDown } from "lucide-react";
import { MissedCallTag } from "@/components/missed-call-tag";
import { Badge } from "@/components/ui/badge";
import { isOptedOut, type MessageKind, outreachStatus } from "@/lib/outreach";
import { SUMMARY_PHONE } from "@/lib/summary";
import { HandBackButton, OwnerReplyForm, ResolveButton, ReviewAskButton } from "./forms";

export type MessageRow = {
  id: string;
  direction: "in" | "out" | "owner";
  client_phone: string;
  body: string;
  needs_owner: boolean;
  resolved_at: string | null;
  missed_call: boolean;
  kind: MessageKind;
  created_at: string;
};

type Conversation = {
  clientPhone: string;
  messages: MessageRow[]; // oldest first
  lastAt: string;
  openCount: number;
};

const TZ = "America/New_York";

// "Nov 1 · 4:39 PM"
const formatTime = (iso: string): string => {
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-US", { timeZone: TZ, month: "short", day: "numeric" });
  return `${day} · ${formatClock(iso)}`;
};

const formatClock = (iso: string): string =>
  new Date(iso).toLocaleTimeString("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" });

const isOpen = (m: MessageRow): boolean => m.needs_owner && !m.resolved_at;

// Rows arrive newest first; build one thread per client, most recent thread first.
const groupByClient = (rows: readonly MessageRow[]): Conversation[] => {
  const threads = rows.reduce((map, row) => {
    map.set(row.client_phone, [row, ...(map.get(row.client_phone) ?? [])]);
    return map;
  }, new Map<string, MessageRow[]>());

  return [...threads.entries()]
    .map(([clientPhone, messages]) => ({
      clientPhone,
      messages,
      lastAt: messages[messages.length - 1]?.created_at ?? "",
      openCount: messages.filter(isOpen).length,
    }))
    .sort((a, b) => b.openCount - a.openCount || b.lastAt.localeCompare(a.lastAt));
};

const Bubble = ({ message }: { message: MessageRow }) => {
  if (message.direction === "owner") {
    return (
      <div className="flex max-w-[90%] flex-col items-center gap-1 self-center rounded-lg border border-dashed px-3 py-2 text-center text-xs text-muted-foreground">
        <span className="flex items-center gap-1 font-medium">
          <Bell className="size-3" /> Alert to you · {formatTime(message.created_at)}
        </span>
        <span className="whitespace-pre-line">{message.body}</span>
        {message.needs_owner && <ResolveButton id={message.id} resolved={Boolean(message.resolved_at)} />}
      </div>
    );
  }

  const fromClient = message.direction === "in";
  return (
    <div className={`flex max-w-[85%] flex-col gap-1 ${fromClient ? "self-start" : "self-end items-end"}`}>
      <p
        className={`whitespace-pre-line break-words rounded-2xl px-3 py-2 text-sm ${
          fromClient ? "rounded-bl-sm bg-muted" : "rounded-br-sm bg-primary text-primary-foreground"
        }`}
      >
        {message.body}
      </p>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>
          {fromClient ? "Client" : message.kind === "owner_reply" ? "You" : message.kind === "visit_check" ? "How-was-it ask" : message.kind === "review_ask" ? "Review ask" : message.kind === "win_back" ? "Come-back text" : "AI reply"} · {formatTime(message.created_at)}
        </span>
        {message.needs_owner && <ResolveButton id={message.id} resolved={Boolean(message.resolved_at)} />}
      </div>
    </div>
  );
};

export function Conversations({
  rows,
  reviewUrl,
  handlingPhones,
}: {
  rows: readonly MessageRow[];
  reviewUrl: string;
  handlingPhones: ReadonlySet<string>;
}) {
  const conversations = groupByClient(rows);
  const now = new Date();
  if (conversations.length === 0)
    return (
      <p className="rounded-xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
        No messages yet. When a client calls or texts, the chat shows up here.
      </p>
    );

  return (
    <ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
      {conversations.map((c) => {
        const last = c.messages[c.messages.length - 1];
        const isSummary = c.clientPhone === SUMMARY_PHONE;
        return (
          <li key={c.clientPhone}>
            <details open={c.openCount > 0} className="group">
              <summary className="flex cursor-pointer list-none items-start gap-3 px-4 py-3.5 transition-colors hover:bg-muted/60 group-open:bg-muted/40 md:px-5 [&::-webkit-details-marker]:hidden">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-medium tabular-nums">{isSummary ? "Daily summaries" : c.clientPhone}</span>
                    {c.openCount > 0 && <Badge className="bg-violet-100 text-violet-800">{c.openCount} {c.openCount === 1 ? "needs" : "need"} you</Badge>}
                    {c.messages[0]?.missed_call && <MissedCallTag time={formatClock(c.messages[0].created_at)} />}
                  </div>
                  {last && <p className="truncate text-sm text-muted-foreground">{last.body}</p>}
                </div>
                <span className="flex shrink-0 items-center gap-1.5 pt-0.5 text-xs text-muted-foreground tabular-nums">
                  {formatTime(c.lastAt)}
                  <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
                </span>
              </summary>
              <div className="flex flex-col gap-3 border-t bg-background px-4 py-4 md:px-5">
                {c.messages.map((m) => (
                  <Bubble key={m.id} message={m} />
                ))}
                {!isSummary && (
                  <>
                    {handlingPhones.has(c.clientPhone) && <HandBackButton clientPhone={c.clientPhone} />}
                    <OwnerReplyForm clientPhone={c.clientPhone} optedOut={isOptedOut(c.messages)} />
                    <ReviewAskButton
                      clientPhone={c.clientPhone}
                      status={outreachStatus(c.messages, "visit_check", now, reviewUrl)}
                    />
                  </>
                )}
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}
