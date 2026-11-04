"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { NotAdminError, requireAdmin } from "@/lib/admin";
import { getEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/server";

export type ActionState = { ok: boolean; message: string };

const E164 = /^\+[1-9]\d{6,14}$/;
const NUMBER_TAKEN = "This Twilio number is already used by another salon.";
const HAS_SALON = "This email already has a salon.";
// Postgres unique_violation (only `twilio_number` and `owner_id` are unique on salons).
const UNIQUE_VIOLATION = "23505";

// Empty means "not set" (null in the database).
const optionalPhone = (label: string) =>
  z
    .string()
    .trim()
    .refine((value) => value === "" || E164.test(value), `${label} must look like +16175550123.`)
    .transform((value) => value || null);

const CreateSalonSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter the owner's email.")),
  name: z.string().trim().min(1, "Salon name is required.").max(100, "Salon name must be under 100 characters."),
  twilioNumber: optionalPhone("Twilio number"),
  ownerPhone: optionalPhone("Owner phone"),
});

const NumbersSchema = z.object({
  twilioNumber: optionalPhone("Twilio number"),
  ownerPhone: optionalPhone("Owner phone"),
});

const IdSchema = z.uuid();

const fail = (message: string): ActionState => ({ ok: false, message });
const firstIssue = (error: z.ZodError): string => error.issues[0]?.message ?? "Invalid input.";

// Checks the admin first, then runs the task. Raw Supabase errors are logged, never shown.
const run = async (task: (db: ReturnType<typeof createAdminClient>) => Promise<ActionState>): Promise<ActionState> => {
  try {
    await requireAdmin();
    const result = await task(createAdminClient());
    if (result.ok) revalidatePath("/admin");
    return result;
  } catch (error) {
    if (error instanceof NotAdminError) return fail(error.message);
    console.error("[admin] Action failed:", error);
    return fail("Something went wrong. Please try again.");
  }
};

export async function createSalon(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = CreateSalonSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { email, name, twilioNumber, ownerPhone } = parsed.data;

  return run(async (db) => {
    // Check the number before sending an invite, so a taken number does not leave a stray user.
    if (twilioNumber) {
      const { data: taken, error } = await db.from("salons").select("id").eq("twilio_number", twilioNumber).maybeSingle();
      if (error) throw error;
      if (taken) return fail(NUMBER_TAKEN);
    }

    // The invite link signs the owner in, then /reset-password lets them choose a password.
    const redirectTo = new URL("/auth/confirm?next=/reset-password", getEnv().PUBLIC_BASE_URL).toString();
    const { data: invited, error: inviteError } = await db.auth.admin.inviteUserByEmail(email, { redirectTo });
    if (inviteError) {
      if (inviteError.code === "email_exists" || inviteError.code === "user_already_exists") {
        return fail("This email already has an account.");
      }
      throw inviteError;
    }

    // Supabase re-sends the invite to a user who has not accepted yet and returns that same user.
    // Deleting a user cascades to their salon, services and messages, so check for a salon first.
    const ownsSalon = async (): Promise<boolean> => {
      const { data, error } = await db.from("salons").select("id").eq("owner_id", invited.user.id).maybeSingle();
      if (error) throw error;
      return !!data;
    };
    if (await ownsSalon()) return fail(HAS_SALON);

    const { error: insertError } = await db
      .from("salons")
      .insert({ owner_id: invited.user.id, name, twilio_number: twilioNumber, owner_phone: ownerPhone });
    if (insertError) {
      console.error("[admin] Salon insert failed:", insertError);
      // Undo the invite so the operator can retry, but only for a user with no salon.
      // If the check itself fails, keep the user: a stray invite is safer than lost data.
      const safeToDelete = await ownsSalon().then(
        (owns) => !owns,
        () => false,
      );
      if (safeToDelete) {
        const { error: cleanupError } = await db.auth.admin.deleteUser(invited.user.id);
        if (cleanupError) console.error("[admin] Could not remove invited user after failed insert:", cleanupError);
      }
      if (insertError.code !== UNIQUE_VIOLATION) return fail("Could not create the salon. Please try again.");
      return fail(insertError.message.includes("owner_id") ? HAS_SALON : NUMBER_TAKEN);
    }

    return { ok: true, message: `Invite sent to ${email}.` };
  });
}

export async function updateSalonNumbers(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = IdSchema.safeParse(formData.get("id"));
  if (!id.success) return fail("Unknown salon.");
  const parsed = NumbersSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(firstIssue(parsed.error));

  return run(async (db) => {
    const { data, error } = await db
      .from("salons")
      .update({ twilio_number: parsed.data.twilioNumber, owner_phone: parsed.data.ownerPhone })
      .eq("id", id.data)
      .select("id");
    if (error) {
      if (error.code === UNIQUE_VIOLATION) return fail(NUMBER_TAKEN);
      throw error;
    }
    return data.length ? { ok: true, message: "Saved." } : fail("Unknown salon.");
  });
}

export async function closeTicket(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = IdSchema.safeParse(formData.get("id"));
  if (!id.success) return fail("Unknown ticket.");

  return run(async (db) => {
    const { error } = await db.from("support_tickets").update({ status: "closed" }).eq("id", id.data).eq("status", "open");
    if (error) throw error;
    return { ok: true, message: "Closed." };
  });
}
