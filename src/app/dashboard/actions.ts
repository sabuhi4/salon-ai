"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { logMessage } from "@/lib/db";
import { isOptedOut, isQuiet, OWNER_REPLY_MAX, type OutreachRow, outreachStatus, RESEND_DAYS, shortDate, visitCheckText, WIN_BACK_AFTER_DAYS, winBackText } from "@/lib/outreach";
import { MISSED_CALL_MAX } from "@/lib/salon";
import { createClient } from "@/lib/supabase/server";
import { isE164, sendSms } from "@/lib/twilio";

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
  reviewUrl: z.union([
    z.literal(""),
    z.url({ protocol: /^https$/, error: "Review link must start with https://." }).max(300, "Review link is too long."),
  ]),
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
  const { data: salon, error } = await supabase.from("salons").select("id, twilio_number").eq("owner_id", auth.user.id).single();
  if (error || !salon) throw new Error("No salon found for this account.");
  return { supabase, salonId: salon.id as string, from: salon.twilio_number as string | null };
};

const run = async (task: () => Promise<ActionState>): Promise<ActionState> => {
  try {
    const result = await task();
    if (result.ok) revalidatePath("/dashboard", "layout");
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
    const { name, address, bookingUrl, reviewUrl, ownerPhone, hours, notes } = parsed.data;
    const { error } = await supabase
      .from("salons")
      .update({ name, address, booking_url: bookingUrl, review_url: reviewUrl, owner_phone: ownerPhone || null, hours, notes })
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

type OwnerClient = Awaited<ReturnType<typeof requireOwnerSalon>>["supabase"];

const loadClientRows = async (supabase: OwnerClient, salonId: string, clientPhone: string) => {
  const { data, error } = await supabase
    .from("messages")
    .select("direction, body, kind, created_at")
    .eq("salon_id", salonId)
    .eq("client_phone", clientPhone)
    .returns<OutreachRow[]>();
  return error ? null : (data ?? []);
};

// Twilio error 21610: the number replied STOP, so Twilio blocks texts to it.
const OPTED_OUT_CODE = 21610;
const sendError = (code?: number): string => (code === OPTED_OUT_CODE ? "This client opted out." : "Could not send the text.");

export async function askForReview(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const clientPhone = String(formData.get("clientPhone") ?? "");
  if (!isE164(clientPhone)) return fail("Unknown client.");

  return run(async () => {
    const { supabase, salonId, from } = await requireOwnerSalon();
    const { data: salon, error: salonError } = await supabase
      .from("salons")
      .select("name, review_url")
      .eq("id", salonId)
      .single<{ name: string; review_url: string }>();
    if (salonError || !salon) return fail("Could not load your salon.");

    // Check again on the server: the page may be old, and a client may have texted STOP since.
    const rows = await loadClientRows(supabase, salonId, clientPhone);
    if (!rows) return fail("Could not check this client.");
    if (rows.length === 0) return fail("Unknown client.");

    const status = outreachStatus(rows, "visit_check", new Date(), salon.review_url);
    if (status.state === "no-link") return fail("Add your review link in Salon info first.");
    if (status.state === "opted-out") return fail("This client opted out.");
    if (status.state === "sent-recently") {
      return fail(`You asked this client on ${shortDate(status.sentAt)}. Try again after ${RESEND_DAYS} days.`);
    }

    const body = visitCheckText(salon.name);
    const sent = await sendSms({ from, to: clientPhone, body });
    if (!sent.ok) {
      console.error("[dashboard] Review ask failed:", sent.error);
      return fail(sendError(sent.code));
    }
    await logMessage({ salonId, direction: "out", clientPhone, body, kind: "visit_check" });
    return { ok: true, message: "Sent. A happy answer gets your review link." };
  });
}

export async function sendWinBack(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const clientPhone = String(formData.get("clientPhone") ?? "");
  if (!isE164(clientPhone)) return fail("Unknown client.");

  return run(async () => {
    const { supabase, salonId, from } = await requireOwnerSalon();
    const { data: salon, error: salonError } = await supabase
      .from("salons")
      .select("name, booking_url")
      .eq("id", salonId)
      .single<{ name: string; booking_url: string }>();
    if (salonError || !salon) return fail("Could not load your salon.");

    const rows = await loadClientRows(supabase, salonId, clientPhone);
    if (!rows) return fail("Could not check this client.");
    if (rows.length === 0) return fail("Unknown client.");

    const now = new Date();
    const status = outreachStatus(rows, "win_back", now);
    if (status.state === "opted-out") return fail("This client opted out.");
    if (status.state === "sent-recently") {
      return fail(`You texted this client on ${shortDate(status.sentAt)}. Try again after ${RESEND_DAYS} days.`);
    }
    if (!isQuiet(rows, now)) return fail(`This client texted in the last ${WIN_BACK_AFTER_DAYS / 7} weeks.`);

    const body = winBackText(salon.name, salon.booking_url);
    const sent = await sendSms({ from, to: clientPhone, body });
    if (!sent.ok) {
      console.error("[dashboard] Win-back text failed:", sent.error);
      return fail(sendError(sent.code));
    }
    await logMessage({ salonId, direction: "out", clientPhone, body, kind: "win_back" });
    return { ok: true, message: "Come-back text sent." };
  });
}

const OwnerReplySchema = z
  .string()
  .trim()
  .min(1, "Write a reply first.")
  .max(OWNER_REPLY_MAX, `Use at most ${OWNER_REPLY_MAX} characters.`);

// The owner texts a client from the inbox (feature 15); the AI then stays quiet for that client.
export async function sendOwnerReply(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const clientPhone = String(formData.get("clientPhone") ?? "");
  if (!isE164(clientPhone)) return fail("Unknown client.");
  const body = OwnerReplySchema.safeParse(formData.get("body") ?? "");
  if (!body.success) return fail(firstIssue(body.error));

  return run(async () => {
    const { supabase, salonId, from } = await requireOwnerSalon();
    const rows = await loadClientRows(supabase, salonId, clientPhone);
    if (!rows) return fail("Could not check this client.");
    if (rows.length === 0) return fail("Unknown client.");
    if (isOptedOut(rows)) return fail("This client opted out.");

    const sent = await sendSms({ from, to: clientPhone, body: body.data });
    if (!sent.ok) {
      console.error("[dashboard] Owner reply failed:", sent.error);
      return fail(sendError(sent.code));
    }
    await logMessage({ salonId, direction: "out", clientPhone, body: body.data, kind: "owner_reply" });

    const { error } = await supabase
      .from("ai_off_clients")
      .upsert({ salon_id: salonId, client_phone: clientPhone }, { onConflict: "salon_id,client_phone", ignoreDuplicates: true });
    if (error) {
      console.error("[dashboard] Could not mark owner handling:", error);
      return { ok: true, message: "Sent. The AI may still answer this client." };
    }
    return { ok: true, message: "Sent." };
  });
}

export async function handBackToAi(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const clientPhone = String(formData.get("clientPhone") ?? "");
  if (!isE164(clientPhone)) return fail("Unknown client.");

  return run(async () => {
    const { supabase, salonId } = await requireOwnerSalon();
    const { error } = await supabase.from("ai_off_clients").delete().eq("salon_id", salonId).eq("client_phone", clientPhone);
    return error ? fail("Could not hand the chat back.") : { ok: true, message: "" };
  });
}
