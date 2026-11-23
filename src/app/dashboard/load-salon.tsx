import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { type Salon, SALON_SELECT, SalonRowSchema, toSalon } from "@/lib/salon";
import { createClient } from "@/lib/supabase/server";

type Loaded =
  | { status: "ok"; supabase: Awaited<ReturnType<typeof createClient>>; salon: Salon }
  | { status: "no-salon"; email: string };

// The signed-in owner's salon, read once per request and shared by the dashboard pages.
export const loadOwnerSalon = cache(async (): Promise<Loaded> => {
  // Render only at request time: the Supabase client reads the clock to check token expiry.
  await connection();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");

  const { data: row, error } = await supabase.from("salons").select(SALON_SELECT).eq("owner_id", auth.user.id).maybeSingle();
  const parsed = SalonRowSchema.safeParse(row);
  if (error || !parsed.success) return { status: "no-salon", email: auth.user.email ?? "this account" };
  return { status: "ok", supabase, salon: toSalon(parsed.data) };
});

export function NoSalon({ email }: Readonly<{ email: string }>) {
  return (
    <p className="text-sm text-destructive">
      No salon is linked to {email} yet. Run <code>supabase/seed-demo-salon.sql</code> with this email.
    </p>
  );
}
