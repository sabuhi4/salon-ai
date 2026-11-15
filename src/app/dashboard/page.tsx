import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AppHeader } from "@/components/app-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CallsSavedRowSchema, countCallsSaved, monthBounds } from "@/lib/calls-saved";
import { SALON_SELECT, SalonRowSchema, toSalon } from "@/lib/salon";
import { createClient } from "@/lib/supabase/server";
import { type CallsSavedProps, CallsSavedCard } from "./calls-saved";
import { Conversations, type MessageRow } from "./conversations";
import { AiSwitch, MissedCallForm, SalonForm } from "./forms";
import { ServicesTable } from "./services-table";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// Header numbers for the owner. Runs once per request (the page is dynamic), so reading the clock is fine.
const getStats = (rows: readonly MessageRow[]) => {
  const weekAgo = new Date(Date.now() - WEEK_MS).toISOString();
  const thisWeek = rows.filter((m) => m.created_at >= weekAgo);
  return [
    { label: "Needs you", value: rows.filter((m) => m.needs_owner && !m.resolved_at).length },
    { label: "Client texts (7 days)", value: thisWeek.filter((m) => m.direction === "in").length },
    { label: "AI replies (7 days)", value: thisWeek.filter((m) => m.direction === "out").length },
  ];
};

const Stat = ({ label, value }: { label: string; value: number }) => (
  <Card size="sm">
    <CardContent>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-heading text-2xl font-semibold tabular-nums">{value}</p>
    </CardContent>
  </Card>
);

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
    .select("id, direction, client_phone, body, needs_owner, resolved_at, created_at")
    .eq("salon_id", salon.id)
    .order("created_at", { ascending: false })
    .limit(300)
    .returns<MessageRow[]>();

  const rows = messages ?? [];
  const stats = getStats(rows);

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

  return (
    <>
      <section id="overview" className="flex scroll-mt-28 flex-col gap-6 sm:scroll-mt-20">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">{salon.name}</h1>
          <p className="text-sm text-muted-foreground">
            {salon.aiPaused
              ? "Your AI is paused. Missed calls still get a text."
              : "Your AI answers missed calls and texts for you."}
          </p>
        </div>

        <AiSwitch paused={salon.aiPaused} hasOwnerPhone={Boolean(salon.ownerPhone)} />

        <div className="grid grid-cols-3 gap-3">
          {stats.map((s) => (
            <Stat key={s.label} {...s} />
          ))}
        </div>

        <CallsSavedCard {...callsSaved} />
      </section>

      <Card id="missed-call" className="scroll-mt-28 sm:scroll-mt-20">
        <CardHeader>
          <CardTitle>Missed-call text</CardTitle>
          <CardDescription>What a client gets when you miss their call.</CardDescription>
        </CardHeader>
        <CardContent>
          <MissedCallForm salon={salon} />
        </CardContent>
      </Card>

      <Card id="conversations" className="scroll-mt-28 sm:scroll-mt-20">
        <CardHeader>
          <CardTitle>Conversations</CardTitle>
          <CardDescription>Chats that need you are open and at the top.</CardDescription>
        </CardHeader>
        <CardContent>
          <Conversations rows={rows} />
        </CardContent>
      </Card>

      <Card id="services" className="scroll-mt-28 sm:scroll-mt-20">
        <CardHeader>
          <CardTitle>Services and prices</CardTitle>
          <CardDescription>The AI uses these to answer price questions.</CardDescription>
        </CardHeader>
        <CardContent>
          <ServicesTable services={salon.services} />
        </CardContent>
      </Card>

      <Card id="salon-info" className="scroll-mt-28 sm:scroll-mt-20">
        <CardHeader>
          <CardTitle>Salon info</CardTitle>
          <CardDescription>Hours, address and booking link the AI shares with clients.</CardDescription>
        </CardHeader>
        <CardContent>
          <SalonForm salon={salon} />
        </CardContent>
      </Card>
    </>
  );
}

export default function DashboardPage() {
  return (
    <div className="flex flex-1 flex-col bg-muted/40">
      <AppHeader page="dashboard" />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
          <Dashboard />
        </Suspense>
      </main>
    </div>
  );
}
