"use server";

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/server";
import { type Topic, TOPICS } from "./topics";

export type TicketState = { ok: boolean; message: string };

const TicketSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(100),
  contact: z.union(
    [z.email(), z.string().trim().regex(/^\+?[\d\s().-]{7,20}$/)],
    "Enter an email or a phone number.",
  ),
  topic: z.enum(Object.keys(TOPICS) as [Topic, ...Topic[]], "Pick a topic."),
  message: z.string().trim().min(1, "Message is required.").max(2000, "Message must be under 2000 characters."),
  website: z.literal("", "Could not send."), // hidden field: bots fill it, people don't
});

export async function submitTicket(_prev: TicketState, formData: FormData): Promise<TicketState> {
  const parsed = TicketSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input." };

  try {
    const { name, contact, topic, message } = parsed.data;
    const { error } = await createAdminClient().from("support_tickets").insert({ name, contact, topic, message });
    if (error) throw error;
    return { ok: true, message: "Thank you. We got your message and will reply soon." };
  } catch (error) {
    console.error("[support] submitTicket failed:", error);
    return { ok: false, message: "Could not send. Please try again later." };
  }
}
