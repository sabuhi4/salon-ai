import { describeChange } from "@/lib/calls-saved";

type Counts = { textedBack: number; replied: number };

export type CallsSavedProps =
  | { status: "ok"; label: string; current: Counts; previous: Counts }
  | { status: "error"; label: string };

const Figure = ({ label, value, note, strong }: { label: string; value: number | string; note: string; strong?: boolean }) => (
  <div className="flex flex-col gap-1 rounded-xl border bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)] md:px-5">
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className={`text-3xl font-semibold tracking-tight tabular-nums ${strong ? "text-primary" : ""}`}>{value}</p>
    <p className="text-xs text-muted-foreground tabular-nums">{note}</p>
  </div>
);

// One row of numbers: what needs the owner now, and what the app saved this month.
export function StatsRow({ needsYou, callsSaved }: { needsYou: number; callsSaved: CallsSavedProps }) {
  const ok = callsSaved.status === "ok";
  const empty = ok && callsSaved.current.textedBack + callsSaved.previous.textedBack === 0;
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 [&>*:first-child]:col-span-2 sm:[&>*:first-child]:col-span-1">
        <Figure label="Needs you" value={needsYou} strong={needsYou > 0} note={needsYou === 0 ? "All done" : "Open chats below"} />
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
