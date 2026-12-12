import type { MessageKind, OutreachRow } from "@/lib/outreach";
import { type Salon, SALON_SELECT, SalonRowSchema, toSalon } from "@/lib/salon";
import { createAdminClient } from "@/lib/supabase/server";

export const MISSED_CALL_FAILED_NOTE = "Missed call. Our text did not reach them, please call them back.";

export type MessageDirection = "in" | "out" | "owner";

export type NewMessage = Readonly<{
  id?: string;
  salonId: string;
  direction: MessageDirection;
  clientPhone: string;
  body: string;
  needsOwner?: boolean;
  ownerNote?: string;
  missedCall?: boolean;
  kind?: MessageKind;
}>;

// Finds the salon that owns the Twilio number a call or text came in on.
export const getSalonByNumber = async (twilioNumber: string): Promise<Salon | null> => {
  try {
    const { data, error } = await createAdminClient()
      .from("salons")
      .select(SALON_SELECT)
      .eq("twilio_number", twilioNumber)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const parsed = SalonRowSchema.safeParse(data);
    if (!parsed.success) {
      console.error("[db] Unexpected salon row:", parsed.error.message);
      return null;
    }
    return toSalon(parsed.data);
  } catch (error) {
    console.error("[db] getSalonByNumber failed:", error);
    return null;
  }
};

// Logging must never break a reply, so errors are only reported.
export const logMessage = async (message: NewMessage): Promise<void> => {
  try {
    const { error } = await createAdminClient().from("messages").insert({
      ...(message.id ? { id: message.id } : {}),
      salon_id: message.salonId,
      direction: message.direction,
      client_phone: message.clientPhone,
      body: message.body,
      needs_owner: message.needsOwner ?? false,
      owner_note: message.ownerNote ?? null,
      missed_call: message.missedCall ?? false,
      // Only outreach rows set it; chat rows use the column default.
      ...(message.kind ? { kind: message.kind } : {}),
    });
    if (error) throw error;
  } catch (error) {
    console.error("[db] logMessage failed:", error);
  }
};

// Turns a missed-call text that did not arrive into a "Needs you" alert, so it is not counted as sent.
// Returns the caller's phone, or null when there was nothing to change (already done, or not found).
export const markMissedCallTextFailed = async (salonId: string, messageId: string): Promise<string | null> => {
  try {
    const { data, error } = await createAdminClient()
      .from("messages")
      .update({ direction: "owner", needs_owner: true, body: MISSED_CALL_FAILED_NOTE, owner_note: MISSED_CALL_FAILED_NOTE })
      .eq("id", messageId)
      .eq("salon_id", salonId)
      .eq("direction", "out")
      .eq("missed_call", true)
      .select("client_phone")
      .maybeSingle<{ client_phone: string }>();
    if (error) throw error;
    return data?.client_phone ?? null;
  } catch (error) {
    console.error("[db] markMissedCallTextFailed failed:", error);
    return null;
  }
};

// True when the owner is handling this client in the inbox (feature 15): the AI stays quiet.
// A read error counts as "not handling", so the client still gets an answer.
export const isOwnerHandling = async (salonId: string, clientPhone: string): Promise<boolean> => {
  try {
    const { data, error } = await createAdminClient()
      .from("ai_off_clients")
      .select("client_phone")
      .eq("salon_id", salonId)
      .eq("client_phone", clientPhone)
      .maybeSingle();
    if (error) throw error;
    return data !== null;
  } catch (error) {
    console.error("[db] isOwnerHandling failed:", error);
    return false;
  }
};

// The client's recent messages (newest 20), before the current text is logged. Errors → empty list.
export const getClientRows = async (salonId: string, clientPhone: string): Promise<OutreachRow[]> => {
  try {
    const { data, error } = await createAdminClient()
      .from("messages")
      .select("direction, body, kind, created_at")
      .eq("salon_id", salonId)
      .eq("client_phone", clientPhone)
      .order("created_at", { ascending: false })
      .limit(20)
      .returns<OutreachRow[]>();
    if (error) throw error;
    return data ?? [];
  } catch (error) {
    console.error("[db] getClientRows failed:", error);
    return [];
  }
};
