import { LogOut } from "lucide-react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SALON_SELECT, SalonRowSchema, toSalon } from "@/lib/salon";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../login/actions";
import { Conversations, type MessageRow } from "./conversations";
import { AddServiceForm, SalonForm, ServiceRow } from "./forms";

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

  return (
    <>
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">{salon.name}</h1>
        <p className="text-sm text-muted-foreground">Your AI answers missed calls and texts for you.</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <Stat key={s.label} {...s} />
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Conversations</CardTitle>
          <CardDescription>Chats that need you are open and at the top.</CardDescription>
        </CardHeader>
        <CardContent>
          <Conversations rows={rows} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Services and prices</CardTitle>
          <CardDescription>The AI uses these to answer price questions.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-col gap-2 pb-4">
            {salon.services.map((service) => (
              <ServiceRow key={service.id} service={service} />
            ))}
          </ul>
          <AddServiceForm />
        </CardContent>
      </Card>

      <Card>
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
      <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-4">
          <Brand />
          <form action={signOut}>
            <Button type="submit" variant="ghost" size="sm">
              <LogOut /> Sign out
            </Button>
          </form>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
          <Dashboard />
        </Suspense>
      </main>
    </div>
  );
}
