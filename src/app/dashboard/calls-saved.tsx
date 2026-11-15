import { describeChange } from "@/lib/calls-saved";

type Counts = { textedBack: number; replied: number };

export type CallsSavedProps =
  | { status: "ok"; label: string; current: Counts; previous: Counts }
  | { status: "error"; label: string };

const Figure = ({ label, value, note }: { label: string; value: number | string; note: string }) => (
  <div className="flex flex-col gap-1 rounded-xl border bg-card p-4">
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="font-heading text-3xl font-medium tabular-nums">{value}</p>
    <p className="text-xs text-muted-foreground tabular-nums">{note}</p>
  </div>
);

// One row of numbers: what needs the owner now, and what the app saved this month.
export function StatsRow({ needsYou, callsSaved }: { needsYou: number; callsSaved: CallsSavedProps }) {
  const ok = callsSaved.status === "ok";
  const empty = ok && callsSaved.current.textedBack + callsSaved.previous.textedBack === 0;
  return (
    <div className="flex flex-col gap-2">
      <div className="grid gap-3 sm:grid-cols-3">
        <Figure label="Needs you" value={needsYou} note={needsYou === 0 ? "All done" : "Open chats below"} />
        <Figure
          label="Missed calls texted back"
          value={ok ? callsSaved.current.textedBack : "–"}
          note={ok ? describeChange(callsSaved.current.textedBack, callsSaved.previous.textedBack) : callsSaved.label}
        />
        <Figure
          label="Clients who replied"
          value={ok ? callsSaved.current.replied : "–"}
          note={ok ? describeChange(callsSaved.current.replied, callsSaved.previous.replied) : callsSaved.label}
        />
      </div>
      {!ok && (
        <p className="text-sm text-destructive" role="status">
          Could not load this month&apos;s numbers.
        </p>
      )}
      {empty && <p className="text-sm text-muted-foreground">Numbers appear after your first missed call.</p>}
    </div>
  );
}
