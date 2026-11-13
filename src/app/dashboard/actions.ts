"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { MISSED_CALL_MAX } from "@/lib/salon";
import { createClient } from "@/lib/supabase/server";

export type ActionState = { ok: boolean; message: string };

const lines = (max: number) =>
  z
    .string()
    .transform((text) => text.split("\n").map((line) => line.trim()).filter(Boolean))
    .pipe(z.array(z.string().max(200, "Each line must be under 200 characters.")).max(max, `Use at most ${max} lines.`));

const SalonSchema = z.object({
  name: z.string().trim().min(1, "Salon name is required.").max(100),
  address: z.string().trim().max(200),
  bookingUrl: z.union([z.literal(""), z.url("Booking link must be a full URL (https://…).")]),
  ownerPhone: z.union([z.literal(""), z.string().regex(/^\+[1-9]\d{6,14}$/, "Phone must look like +16175550123.")]),
  hours: lines(14),
  notes: lines(20),
});

const ServiceSchema = z.object({
  name: z.string().trim().min(1, "Service name is required.").max(100),
  price: z.string().trim().min(1, "Price is required.").max(40),
  minutes: z.coerce.number().int().min(5, "Minutes must be 5–600.").max(600, "Minutes must be 5–600."),
});

const MissedCallTextSchema = z.string().trim().max(MISSED_CALL_MAX, `Use at most ${MISSED_CALL_MAX} characters.`);

const IdSchema = z.uuid();

const fail = (message: string): ActionState => ({ ok: false, message });
const firstIssue = (error: z.ZodError): string => error.issues[0]?.message ?? "Invalid input.";

// Every action re-checks the signed-in user; RLS also limits rows to the owner's salon.
const requireOwnerSalon = async () => {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Not signed in.");
  const { data: salon, error } = await supabase.from("salons").select("id").eq("owner_id", auth.user.id).single();
  if (error || !salon) throw new Error("No salon found for this account.");
  return { supabase, salonId: salon.id as string };
};

const run = async (task: () => Promise<ActionState>): Promise<ActionState> => {
  try {
    const result = await task();
    if (result.ok) revalidatePath("/dashboard");
    return result;
  } catch (error) {
    console.error("[dashboard] Action failed:", error);
    return fail(error instanceof Error ? error.message : "Something went wrong.");
  }
};

export async function updateSalon(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = SalonSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(firstIssue(parsed.error));

  return run(async () => {
    const { supabase, salonId } = await requireOwnerSalon();
    const { name, address, bookingUrl, ownerPhone, hours, notes } = parsed.data;
    const { error } = await supabase
      .from("salons")
      .update({ name, address, booking_url: bookingUrl, owner_phone: ownerPhone || null, hours, notes })
      .eq("id", salonId);
    return error ? fail("Could not save salon info.") : { ok: true, message: "Saved." };
  });
}

export async function addService(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = ServiceSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(firstIssue(parsed.error));

  return run(async () => {
    const { supabase, salonId } = await requireOwnerSalon();
    const { error } = await supabase.from("services").insert({ salon_id: salonId, ...parsed.data });
    return error ? fail("Could not add service.") : { ok: true, message: "Service added." };
  });
}

export async function updateService(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = IdSchema.safeParse(formData.get("id"));
  const parsed = ServiceSchema.safeParse(Object.fromEntries(formData));
  if (!id.success) return fail("Unknown service.");
  if (!parsed.success) return fail(firstIssue(parsed.error));

  return run(async () => {
    const { supabase, salonId } = await requireOwnerSalon();
    const { error } = await supabase.from("services").update(parsed.data).eq("id", id.data).eq("salon_id", salonId);
    return error ? fail("Could not save service.") : { ok: true, message: "Saved." };
  });
}

export async function setMessageResolved(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = IdSchema.safeParse(formData.get("id"));
  if (!id.success) return fail("Unknown message.");
  const resolved = formData.get("resolved") === "true";

  return run(async () => {
    const { supabase, salonId } = await requireOwnerSalon();
    const { error } = await supabase
      .from("messages")
      .update({ resolved_at: resolved ? new Date().toISOString() : null })
      .eq("id", id.data)
      .eq("salon_id", salonId)
      .eq("needs_owner", true);
    return error ? fail("Could not update message.") : { ok: true, message: "" };
  });
}

export async function deleteService(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = IdSchema.safeParse(formData.get("id"));
  if (!id.success) return fail("Unknown service.");

  return run(async () => {
    const { supabase, salonId } = await requireOwnerSalon();
    const { error } = await supabase.from("services").delete().eq("id", id.data).eq("salon_id", salonId);
    return error ? fail("Could not delete service.") : { ok: true, message: "Deleted." };
  });
}

export async function setAiPaused(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const paused = z.enum(["true", "false"]).safeParse(formData.get("paused"));
  if (!paused.success) return fail("Unknown setting.");

  return run(async () => {
    const { supabase, salonId } = await requireOwnerSalon();
    const { error } = await supabase
      .from("salons")
      .update({ ai_paused: paused.data === "true" })
      .eq("id", salonId);
    return error ? fail("Could not change the AI setting.") : { ok: true, message: "" };
  });
}

export async function setMissedCallText(_prev: ActionState, formData: FormData): Promise<ActionState> {
  // The "Use default text" button sends reset=true; an empty text means the default.
  const reset = formData.get("reset") === "true";
  const text = MissedCallTextSchema.safeParse(reset ? "" : (formData.get("missedCallText") ?? ""));
  if (!text.success) return fail(firstIssue(text.error));

  return run(async () => {
    const { supabase, salonId } = await requireOwnerSalon();
    const { error } = await supabase.from("salons").update({ missed_call_text: text.data }).eq("id", salonId);
    if (error) return fail("Could not save the missed-call text.");
    return { ok: true, message: text.data ? "Saved." : "Saved. Using the default text." };
  });
}
