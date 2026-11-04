"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { isAdminEmail } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error: string | null };

const LoginSchema = z.object({
  email: z.email("Please enter a valid email."),
  password: z.string().min(6, "Password is too short."),
});

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = LoginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error) return { error: "Wrong email or password." };
  } catch (error) {
    console.error("[login] Sign-in failed:", error);
    return { error: "Something went wrong. Please try again." };
  }
  // Only picks the landing page; /admin checks the signed-in user again.
  redirect(isAdminEmail(parsed.data.email) ? "/admin" : "/dashboard");
}

export async function signOut(): Promise<void> {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch (error) {
    console.error("[login] Sign-out failed:", error);
  }
  redirect("/login");
}
