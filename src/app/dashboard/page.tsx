import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { SALON_SELECT, SalonRowSchema, toSalon } from "@/lib/salon";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../login/actions";
import { AddServiceForm, SalonForm, ServiceRow } from "./forms";

type MessageRow = {
  id: string;
  direction: "in" | "out" | "owner";
  client_phone: string;
  body: string;
  needs_owner: boolean;
  created_at: string;
};

const DIRECTION_LABEL: Record<MessageRow["direction"], string> = {
  in: "Client",
  out: "AI reply",
  owner: "Alert to you",
};

const formatTime = (iso: string): string =>
  new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "short", timeStyle: "short" });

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
      <p className="text-sm text-red-600">
        No salon is linked to {auth.user.email} yet. Run <code>supabase/seed-demo-salon.sql</code> with this email.
      </p>
    );
  }
  const salon = toSalon(parsed.data);

  const { data: messages } = await supabase
    .from("messages")
    .select("id, direction, client_phone, body, needs_owner, created_at")
    .eq("salon_id", salon.id)
    .order("created_at", { ascending: false })
    .limit(50)
    .returns<MessageRow[]>();

  return (
    <>
      <section className="card">
        <h2 className="card-title">Salon info</h2>
        <SalonForm salon={salon} />
      </section>

      <section className="card">
        <h2 className="card-title">Services and prices</h2>
        <ul className="flex flex-col gap-2">
          {salon.services.map((service) => (
            <ServiceRow key={service.id} service={service} />
          ))}
        </ul>
        <AddServiceForm />
      </section>

      <section className="card">
        <h2 className="card-title">Recent messages</h2>
        {!messages?.length ? (
          <p className="text-sm text-neutral-500">No messages yet.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-neutral-200 dark:divide-neutral-800">
            {messages.map((m) => (
              <li key={m.id} className="flex flex-col gap-1 py-3 text-sm">
                <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                  <span className="font-medium text-neutral-700 dark:text-neutral-300">{DIRECTION_LABEL[m.direction]}</span>
                  <span>{m.client_phone}</span>
                  <span>{formatTime(m.created_at)}</span>
                  {m.needs_owner && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800">Needs you</span>}
                </div>
                <p className="break-words">{m.body}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Salon AI</h1>
        <form action={signOut}>
          <button type="submit" className="btn-secondary">Sign out</button>
        </form>
      </header>
      <Suspense fallback={<p className="text-sm text-neutral-500">Loading…</p>}>
        <Dashboard />
      </Suspense>
    </main>
  );
}
