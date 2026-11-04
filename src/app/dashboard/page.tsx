import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { SALON_SELECT, SalonRowSchema, toSalon } from "@/lib/salon";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../login/actions";
import { Conversations, type MessageRow } from "./conversations";
import { AddServiceForm, SalonForm, ServiceRow } from "./forms";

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
    .select("id, direction, client_phone, body, needs_owner, resolved_at, created_at")
    .eq("salon_id", salon.id)
    .order("created_at", { ascending: false })
    .limit(300)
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
        <h2 className="card-title">Conversations</h2>
        <Conversations rows={messages ?? []} />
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
