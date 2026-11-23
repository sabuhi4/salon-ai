import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AppHeader } from "@/components/app-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CallsSavedRowSchema, countCallsSaved, monthBounds } from "@/lib/calls-saved";
import { type OutreachRow, WIN_BACK_WINDOW_DAYS, winBackList, winBackText } from "@/lib/outreach";
import { SALON_SELECT, SalonRowSchema, toSalon } from "@/lib/salon";
import { SUMMARY_PHONE } from "@/lib/summary";
import { createClient } from "@/lib/supabase/server";
import { type CallsSavedProps, StatsRow } from "./calls-saved";
import { Conversations, type MessageRow } from "./conversations";
import { AiSwitch, MissedCallForm, SalonForm } from "./forms";
import { ServicesTable } from "./services-table";
import { TryAssistant } from "./try-assistant";
import { WinBack, type WinBackProps } from "./win-back";

async function Dashboard() {
  // Render only at request time: the Supabase client reads the clock to check token expiry.
  await connection();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");

  const { data: row, error } = await supabase.from("salons").select(SALON_SELECT).eq("owner_id", auth.user.id).maybeSingle();
  const parsed = SalonRowSchema.safeParse(row);
  if (error || !parsed.success) {
    return (
      <p className="text-sm text-destructive">
        No salon is linked to {auth.user.email} yet. Run <code>supabase/seed-demo-salon.sql</code> with this email.
      </p>
    );
  }
  const salon = toSalon(parsed.data);

  const { data: messages } = await supabase
    .from("messages")
    .select("id, direction, client_phone, body, needs_owner, resolved_at, missed_call, kind, created_at")
    .eq("salon_id", salon.id)
    .order("created_at", { ascending: false })
    .limit(300)
    .returns<MessageRow[]>();

  const rows = messages ?? [];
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
      <section id="overview" className="flex scroll-mt-28 flex-col gap-6">
        <div>
          <h1 className="font-heading text-2xl font-medium tracking-tight">{salon.name}</h1>
          <p className="text-sm text-muted-foreground">
            {salon.aiPaused
              ? "Your AI is paused. Missed calls still get a text."
              : "Your AI answers missed calls and texts for you."}
          </p>
        </div>

        <AiSwitch paused={salon.aiPaused} hasOwnerPhone={Boolean(salon.ownerPhone)} />

        <StatsRow needsYou={needsYou} callsSaved={callsSaved} />
      </section>

      <section id="conversations" className="flex scroll-mt-28 flex-col gap-3">
        <h2 className="font-heading text-lg font-medium">Conversations</h2>
        <Conversations rows={rows} reviewUrl={salon.reviewUrl} />
      </section>

      <section id="win-back" className="flex scroll-mt-28 flex-col gap-3">
        <div>
          <h2 className="font-heading text-lg font-medium">Win back</h2>
          <p className="text-sm text-muted-foreground">Clients you have not heard from in a while. Send one a friendly text.</p>
        </div>
        <WinBack {...winBack} />
      </section>

      <h2 className="mt-6 border-t pt-8 font-heading text-lg font-medium">Settings</h2>

      <Card id="missed-call" className="scroll-mt-28">
        <CardHeader>
          <CardTitle>Missed-call text</CardTitle>
          <CardDescription>What a client gets when you miss their call.</CardDescription>
        </CardHeader>
        <CardContent>
          <MissedCallForm salon={salon} />
        </CardContent>
      </Card>

      <Card id="services" className="scroll-mt-28">
        <CardHeader>
          <CardTitle>Services and prices</CardTitle>
        </CardHeader>
        <CardContent>
          <ServicesTable services={salon.services} />
        </CardContent>
      </Card>

      <Card id="salon-info" className="scroll-mt-28">
        <CardHeader>
          <CardTitle>Salon info</CardTitle>
        </CardHeader>
        <CardContent>
          <SalonForm salon={salon} />
        </CardContent>
      </Card>

      <Card id="try-assistant" className="scroll-mt-28">
        <CardHeader>
          <CardTitle>Try your assistant</CardTitle>
          <CardDescription>Text it like a client. You see the same reply a client would get.</CardDescription>
        </CardHeader>
        <CardContent>
          <TryAssistant />
        </CardContent>
      </Card>
    </>
  );
}

export default function DashboardPage() {
  return (
    <div className="warm flex flex-1 flex-col bg-background text-foreground">
      <AppHeader page="dashboard" />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
          <Dashboard />
        </Suspense>
      </main>
    </div>
  );
}
