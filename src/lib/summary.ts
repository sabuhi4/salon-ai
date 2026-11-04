import { z } from "zod";
import { MISSED_CALL_PREFIX } from "@/lib/salon";
import { createAdminClient } from "@/lib/supabase/server";

export const SUMMARY_PHONE = "daily summary";

const MAX_ITEMS = 5;
const MAX_NOTE = 80;

const SummaryRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  owner_phone: z.string(),
  messages: z.array(
    z.object({
      direction: z.enum(["in", "out", "owner"]),
      client_phone: z.string(),
      body: z.string(),
      needs_owner: z.boolean(),
      owner_note: z.string().nullable(),
      resolved_at: z.string().nullable(),
    }),
  ),
});

export type SalonActivity = z.infer<typeof SummaryRowSchema>;

// Salons with an owner phone, each with its messages since `since`.
export const getActivitySince = async (since: Date): Promise<SalonActivity[]> => {
  const { data, error } = await createAdminClient()
    .from("salons")
    .select("id, name, owner_phone, messages(direction, client_phone, body, needs_owner, owner_note, resolved_at)")
    .not("owner_phone", "is", null)
    .gte("messages.created_at", since.toISOString());
  if (error) throw error;
  return z.array(SummaryRowSchema).parse(data);
};

const count = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

const shorten =(text: string, max: number): string =>
  text.length > max ? `${text.slice(0, max - 1)}…` : text;

// Plain-text SMS for the owner, or null when there was no activity.
export const buildSummary = (salon: SalonActivity, dashboardUrl: string): string | null => {
  // Earlier summaries are logged too; they are not activity.
  const messages = salon.messages.filter((m) => m.client_phone !== SUMMARY_PHONE);
  if (messages.length === 0) return null;

  const missedCalls = messages.filter((m) => m.direction === "out" && m.body.startsWith(MISSED_CALL_PREFIX)).length;
  const clientTexts = messages.filter((m) => m.direction === "in").length;
  const aiReplies = messages.filter((m) => m.direction === "out" && !m.body.startsWith(MISSED_CALL_PREFIX)).length;
  const needsYou = messages.filter((m) => m.direction === "out" && m.needs_owner && !m.resolved_at);

  const lines = [
    `[${salon.name}] Last 24h: ${count(missedCalls, "missed call", "missed calls")} texted back, ` +
      `${count(clientTexts, "client text", "client texts")}, ${count(aiReplies, "AI reply", "AI replies")}.`,
  ];
  if (needsYou.length > 0) {
    lines.push(`Needs you (${needsYou.length}):`);
    needsYou
      .slice(0, MAX_ITEMS)
      .forEach((m) => lines.push(`- ${m.client_phone}: ${shorten(m.owner_note || m.body, MAX_NOTE)}`));
    if (needsYou.length > MAX_ITEMS) lines.push(`…and ${needsYou.length - MAX_ITEMS} more`);
  }
  lines.push(`Details: ${dashboardUrl}`);
  return lines.join("\n");
};
