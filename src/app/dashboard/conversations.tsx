import { SUMMARY_PHONE } from "@/lib/summary";
import { ResolveButton } from "./forms";

export type MessageRow = {
  id: string;
  direction: "in" | "out" | "owner";
  client_phone: string;
  body: string;
  needs_owner: boolean;
  resolved_at: string | null;
  created_at: string;
};

type Conversation = {
  clientPhone: string;
  messages: MessageRow[]; // oldest first
  lastAt: string;
  openCount: number;
};

const formatTime = (iso: string): string =>
  new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "short", timeStyle: "short" });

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
      <p className="self-center text-center text-xs text-neutral-500">
        Alert to you · {formatTime(message.created_at)}
        <br />
        <span className="whitespace-pre-line">{message.body}</span>
      </p>
    );
  }

  const fromClient = message.direction === "in";
  return (
    <div className={`flex max-w-[85%] flex-col gap-1 ${fromClient ? "self-start" : "self-end items-end"}`}>
      <p
        className={`whitespace-pre-line break-words rounded-2xl px-3 py-2 text-sm ${
          fromClient ? "bg-neutral-100 dark:bg-neutral-800" : "bg-blue-600 text-white"
        }`}
      >
        {message.body}
      </p>
      <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
        <span>
          {fromClient ? "Client" : "AI reply"} · {formatTime(message.created_at)}
        </span>
        {message.needs_owner && <ResolveButton id={message.id} resolved={Boolean(message.resolved_at)} />}
      </div>
    </div>
  );
};

export function Conversations({ rows }: { rows: readonly MessageRow[] }) {
  const conversations = groupByClient(rows);
  if (conversations.length === 0) return <p className="text-sm text-neutral-500">No messages yet.</p>;

  return (
    <ul className="flex flex-col gap-3">
      {conversations.map((c) => (
        <li key={c.clientPhone}>
          <details open={c.openCount > 0} className="rounded-lg border border-neutral-200 dark:border-neutral-800">
            <summary className="flex cursor-pointer flex-wrap items-center gap-2 px-4 py-3 text-sm">
              <span className="font-medium">{c.clientPhone === SUMMARY_PHONE ? "Daily summaries" : c.clientPhone}</span>
              <span className="text-xs text-neutral-500">
                {c.messages.length} {c.messages.length === 1 ? "message" : "messages"} · last {formatTime(c.lastAt)}
              </span>
              {c.openCount > 0 && (
                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800">{c.openCount} need you</span>
              )}
            </summary>
            <div className="flex flex-col gap-3 border-t border-neutral-200 px-4 py-3 dark:border-neutral-800">
              {c.messages.map((m) => (
                <Bubble key={m.id} message={m} />
              ))}
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
