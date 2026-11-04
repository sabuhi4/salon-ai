"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { getEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type ResetState = { ok: boolean; message: string };

const EmailSchema = z.object({ email: z.email("Please enter a valid email.") });

// The same answer whether or not the email has an account, so the form can't be used to find accounts.
const SENT = "If this email has an account, we sent a reset link. Check your inbox (and spam).";

export async function sendResetLink(_prev: ResetState, formData: FormData): Promise<ResetState> {
  const parsed = EmailSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid email." };

  try {
    // Link back to the site the owner is using (localhost in dev, Vercel in prod).
    const origin = (await headers()).get("origin") ?? getEnv().PUBLIC_BASE_URL;
    const redirectTo = new URL("/auth/confirm?next=/reset-password", origin).toString();
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, { redirectTo });
    if (error) console.error("[reset] resetPasswordForEmail failed:", error.message);
    return { ok: true, message: SENT };
  } catch (error) {
    console.error("[reset] sendResetLink failed:", error);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}
