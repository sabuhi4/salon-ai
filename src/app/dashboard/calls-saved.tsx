import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { describeChange } from "@/lib/calls-saved";

type Counts = { textedBack: number; replied: number };

export type CallsSavedProps =
  | { status: "ok"; label: string; current: Counts; previous: Counts }
  | { status: "error"; label: string };

const Figure = ({ label, value, previous }: { label: string; value: number; previous: number }) => (
  <div className="flex flex-col gap-1">
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="font-heading text-3xl font-semibold tabular-nums">{value}</p>
    <p className="text-xs text-muted-foreground tabular-nums">{describeChange(value, previous)}</p>
  </div>
);

export function CallsSavedCard(props: CallsSavedProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Calls saved</CardTitle>
        <CardDescription>{props.label}</CardDescription>
      </CardHeader>
      <CardContent>
        {props.status === "error" ? (
          <p className="text-sm text-destructive" role="status">
            Could not load this month&apos;s numbers.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-6">
              <Figure label="Missed calls texted back" value={props.current.textedBack} previous={props.previous.textedBack} />
              <Figure label="Clients who replied" value={props.current.replied} previous={props.previous.replied} />
            </div>
            {props.current.textedBack + props.previous.textedBack + props.current.replied + props.previous.replied === 0 && (
              <p className="text-sm text-muted-foreground">Numbers appear after your first missed call.</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
