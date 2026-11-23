import { shortDate, WIN_BACK_AFTER_DAYS, type WinBackClient } from "@/lib/outreach";
import { WinBackButton } from "./forms";

export type WinBackProps = { status: "ok"; clients: readonly WinBackClient[]; preview: string } | { status: "error" };

const SHOWN = 20;

// Quiet clients, one button each: the owner decides who gets a come-back text.
export function WinBack(props: WinBackProps) {
  if (props.status === "error") {
    return (
      <p className="text-sm text-destructive" role="status">
        Could not load clients to win back.
      </p>
    );
  }
  const weeks = WIN_BACK_AFTER_DAYS / 7;
  if (props.clients.length === 0) {
    return (
      <p className="rounded-xl border border-dashed px-4 py-6 text-sm text-muted-foreground">
        No one to win back yet. Clients show up here {weeks} weeks after their last text.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-lg border bg-muted/50 p-3">
        <p className="mb-1 text-xs font-medium text-muted-foreground">They get:</p>
        <p className="text-sm whitespace-pre-wrap">{props.preview}</p>
      </div>
      <ul className="flex flex-col divide-y rounded-xl border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
        {props.clients.slice(0, SHOWN).map((c) => (
          <li key={c.clientPhone} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 text-sm md:px-5">
            <span className="font-medium tabular-nums">{c.clientPhone}</span>
            <span className="text-xs text-muted-foreground">Last text {shortDate(c.lastAt)}</span>
            <WinBackButton clientPhone={c.clientPhone} />
          </li>
        ))}
      </ul>
      {props.clients.length > SHOWN && (
        <p className="text-xs text-muted-foreground">
          Showing the {SHOWN} most recent of {props.clients.length}.
        </p>
      )}
    </div>
  );
}
