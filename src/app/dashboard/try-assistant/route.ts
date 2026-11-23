import { createUIMessageStream, createUIMessageStreamResponse } from "ai";
import { z } from "zod";
import { generateReply, type TryMessage } from "@/lib/ai";
import { SALON_SELECT, SalonRowSchema, toSalon } from "@/lib/salon";
import { createClient } from "@/lib/supabase/server";

// Same limit as a few SMS segments: the test chat should look like a real client text.
const MAX_TEXT = 600;

// Only the parts we read from the useChat body; other fields are ignored.
const BodySchema = z.object({
  messages: z
    .array(z.object({ role: z.string(), parts: z.array(z.object({ type: z.string(), text: z.string().optional() })) }))
    .min(1),
});

const lastClientText = (body: unknown): string => {
  const parsed = BodySchema.safeParse(body);
  const last = parsed.success ? parsed.data.messages.at(-1) : undefined;
  if (last?.role !== "user") return "";
  return last.parts
    .map((part) => (part.type === "text" ? (part.text ?? "") : ""))
    .join("")
    .trim();
};

// "Try your assistant" on the dashboard: the owner texts as a client and sees the exact reply the
// SMS webhook would send (same generateReply, same salon info). Nothing is saved or texted.
export async function POST(request: Request): Promise<Response> {
  try {
    const supabase = await createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return new Response("Please sign in again.", { status: 401 });

    const { data: row, error } = await supabase.from("salons").select(SALON_SELECT).eq("owner_id", auth.user.id).maybeSingle();
    const salonRow = SalonRowSchema.safeParse(row);
    if (error || !salonRow.success) return new Response("No salon found for this account.", { status: 404 });

    const text = lastClientText(await request.json().catch(() => null));
    if (!text) return new Response("Type a message first.", { status: 400 });
    if (text.length > MAX_TEXT) return new Response(`Keep it under ${MAX_TEXT} characters, like a real text.`, { status: 400 });

    // Each test message is answered on its own, like the SMS webhook does today.
    const reply = await generateReply(toSalon(salonRow.data), text);

    const stream = createUIMessageStream<TryMessage>({
      execute: ({ writer }) => {
        writer.write({ type: "start" });
        writer.write({ type: "text-start", id: "reply" });
        writer.write({ type: "text-delta", id: "reply", delta: reply.reply });
        writer.write({ type: "text-end", id: "reply" });
        if (reply.needsOwner) writer.write({ type: "data-handoff", data: { ownerNote: reply.ownerNote } });
        writer.write({ type: "finish" });
      },
    });
    return createUIMessageStreamResponse({ stream });
  } catch (error) {
    console.error("[try-assistant] Failed:", error);
    return new Response("Something went wrong. Try again.", { status: 500 });
  }
}
