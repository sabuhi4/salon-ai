import { Suspense } from "react";
import { PageHeader } from "@/components/app-shell";
import { CallsSavedRowSchema, countCallsSaved, monthBounds } from "@/lib/calls-saved";
import { type OutreachRow, WIN_BACK_WINDOW_DAYS, winBackList, winBackText } from "@/lib/outreach";
import { SUMMARY_PHONE } from "@/lib/summary";
import { type CallsSavedProps, StatsRow } from "./calls-saved";
import { Conversations, type MessageRow } from "./conversations";
import { AiSwitch } from "./forms";
import { loadOwnerSalon, NoSalon } from "./load-salon";
import { WinBack, type WinBackProps } from "./win-back";

async function Inbox() {
  const loaded = await loadOwnerSalon();
  if (loaded.status === "no-salon") return <NoSalon email={loaded.email} />;
  const { supabase, salon } = loaded;

  const { data: messages } = await supabase
    .from("messages")
    .select("id, direction, client_phone, body, needs_owner, resolved_at, missed_call, kind, created_at")
    .eq("salon_id", salon.id)
    .order("created_at", { ascending: false })
    .limit(300)
    .returns<MessageRow[]>();

  const rows = messages ?? [];

  // Clients the owner is handling (feature 15). On a read error, show none: the reply box still works.
  const { data: handling, error: handlingError } = await supabase
    .from("ai_off_clients")
    .select("client_phone")
    .eq("salon_id", salon.id)
    .returns<{ client_phone: string }[]>();
  if (handlingError) console.error("[inbox] ai_off_clients read failed:", handlingError.message);
  const handlingPhones = new Set((handling ?? []).map((h) => h.client_phone));
  const needsYou = rows.filter((m) => m.needs_owner && !m.resolved_at).length;

  // Separate from the 300-row conversation list so a busy month is counted in full.
  const month = monthBounds(new Date());
  const { data: monthRows, error: monthError } = await supabase
    .from("messages")
    .select("direction, client_phone, missed_call, created_at")
    .eq("salon_id", salon.id)
    .gte("created_at", month.lastStart)
    .lt("created_at", month.nextStart);
  const parsedMonth = CallsSavedRowSchema.array().safeParse(monthRows);
  const callsSaved: CallsSavedProps =
    monthError || !parsedMonth.success
      ? { status: "error", label: month.label }
      : {
          status: "ok",
          label: month.label,
          current: countCallsSaved(parsedMonth.data, month.thisStart, month.nextStart),
          previous: countCallsSaved(parsedMonth.data, month.lastStart, month.thisStart),
        };

  // Last 12 months of every client, so quiet clients older than the 300-row list are found.
  const now = new Date();
  const since = new Date(now.getTime() - WIN_BACK_WINDOW_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const { data: yearRows, error: yearError } = await supabase
    .from("messages")
    .select("client_phone, direction, body, kind, created_at")
    .eq("salon_id", salon.id)
    .gte("created_at", since)
    .limit(10000)
    .returns<(OutreachRow & { client_phone: string })[]>();
  const winBack: WinBackProps = yearError
    ? { status: "error" }
    : {
        status: "ok",
        clients: winBackList(yearRows ?? [], now, SUMMARY_PHONE),
        preview: winBackText(salon.name, salon.bookingUrl),
      };

  return (
    <>
      <PageHeader title="Inbox" description={salon.name} />

      <div className="flex flex-col gap-4">
        <AiSwitch paused={salon.aiPaused} hasOwnerPhone={Boolean(salon.ownerPhone)} />
        <StatsRow needsYou={needsYou} callsSaved={callsSaved} />
      </div>

      <section aria-labelledby="conversations" className="flex flex-col gap-3">
        <h2 id="conversations" className="text-lg font-semibold">
          Conversations
        </h2>
        <Conversations rows={rows} reviewUrl={salon.reviewUrl} handlingPhones={handlingPhones} />
      </section>

      <section aria-labelledby="win-back" className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="win-back" className="text-lg font-semibold">
            Win back
          </h2>
          <p className="text-sm text-muted-foreground">Clients you have not heard from in a while. Send one a friendly text.</p>
        </div>
        <WinBack {...winBack} />
      </section>
    </>
  );
}

export default function InboxPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
      <Inbox />
    </Suspense>
  );
}
