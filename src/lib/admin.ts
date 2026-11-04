import type { User } from "@supabase/supabase-js";
import { getAdminEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export class NotAdminError extends Error {
  constructor() {
    super("Not allowed.");
    this.name = "NotAdminError";
  }
}

// True when the email is in ADMIN_EMAILS (compared lowercase).
export const isAdminEmail = (email: string | null | undefined): boolean =>
  !!email && getAdminEnv().ADMIN_EMAILS.includes(email.trim().toLowerCase());

// Reads the signed-in user from Supabase Auth. `user: null` means signed out.
export const getAdminUser = async (): Promise<{ user: User | null; isAdmin: boolean }> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user ?? null;
  const isAdmin = !!user?.email_confirmed_at && isAdminEmail(user.email);
  return { user, isAdmin };
};

// Every admin action calls this first: admin pages use the secret key, which bypasses RLS.
export const requireAdmin = async (): Promise<User> => {
  const { user, isAdmin } = await getAdminUser();
  if (!user || !isAdmin) throw new NotAdminError();
  return user;
};
