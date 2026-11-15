import { PhoneMissed } from "lucide-react";

// Signature detail: the missed call that starts a conversation.
export function MissedCallTag({ time }: { time: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground tabular-nums">
      <PhoneMissed className="size-3.5 text-destructive" strokeWidth={1.5} aria-hidden />
      Missed call · {time}
    </span>
  );
}
