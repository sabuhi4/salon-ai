import twilio from "twilio";
import { classifyVisitReply, generateReply } from "@/lib/ai";
import { getClientRows, getSalonByNumber, isOwnerHandling, logMessage } from "@/lib/db";
import { happyReplyText, isVisitCheckAnswer, unhappyReplyText } from "@/lib/outreach";
import type { Salon } from "@/lib/salon";
import { formToParams, isValidTwilioRequest, sendSms } from "@/lib/twilio";

const PATH = "/api/twilio/sms";

// Twilio handles these opt-out/opt-in keywords itself; we must not reply to them.
const KEYWORDS = new Set([
  "STOP", "STOPALL", "UNSUBSCRIBE", "CANCEL", "END", "QUIT", "OPTOUT", "REVOKE",
  "START", "UNSTOP", "YES", "HELP", "INFO",
]);

const isKeyword = (body: string): boolean => KEYWORDS.has(body.trim().toUpperCase());

const twimlResponse = (twiml: string): Response =>
  new Response(twiml, { status: 200, headers: { "Content-Type": "text/xml" } });

const notifyOwner = async (salon: Salon, from: string, note: string): Promise<void> => {
  if (!salon.ownerPhone) {
    console.warn("[sms] Hand-off needed but salon has no owner phone:", note);
    return;
  }
  const text = `[${salon.name}] Client ${from} needs you: ${note}`;
  const result = await sendSms(salon.ownerPhone, text);
  if (!result.ok) console.error("[sms] Owner alert failed:", result.error);
  await logMessage({ salonId: salon.id, direction: "owner", clientPhone: from, body: text });
};

export async function POST(request: Request): Promise<Response> {
  const twiml = new twilio.twiml.MessagingResponse();
  try {
    const params = formToParams(await request.formData());

    if (!isValidTwilioRequest(request.headers.get("x-twilio-signature"), PATH, params)) {
      return new Response("Invalid Twilio signature", { status: 403 });
    }

    const from = params.From ?? "unknown";
    const body = (params.Body ?? "").trim().slice(0, 1000);
    const salon = await getSalonByNumber(params.To ?? "");

    if (!salon) {
      console.error("[sms] No salon for number:", params.To);
      return twimlResponse(twiml.toString());
    }

    if (!body || isKeyword(body)) {
      await logMessage({ salonId: salon.id, direction: "in", clientPhone: from, body });
      return twimlResponse(twiml.toString());
    }

    // AI paused for the salon, or the owner is handling this client: save the text as
    // "Needs you", alert the owner, send no reply.
    const quietReason = salon.aiPaused
      ? "AI is paused"
      : (await isOwnerHandling(salon.id, from))
        ? "You are handling this chat"
        : null;
    if (quietReason) {
      await logMessage({ salonId: salon.id, direction: "in", clientPhone: from, body, needsOwner: true });
      await notifyOwner(salon, from, `${quietReason}. They texted: ${body.slice(0, 120)}`);
      return twimlResponse(twiml.toString());
    }

    // Answer to "How was your visit?" (feature 16): happy → review link, unhappy → owner.
    const answersVisitCheck = isVisitCheckAnswer(await getClientRows(salon.id, from), new Date());
    await logMessage({ salonId: salon.id, direction: "in", clientPhone: from, body });

    if (answersVisitCheck) {
      const mood = await classifyVisitReply(body);
      if (mood === "happy" && salon.reviewUrl) {
        const reply = happyReplyText(salon.name, salon.reviewUrl);
        await logMessage({ salonId: salon.id, direction: "out", clientPhone: from, body: reply, kind: "review_ask" });
        twiml.message(reply);
        return twimlResponse(twiml.toString());
      }
      if (mood === "unhappy") {
        const reply = unhappyReplyText(salon.name);
        const note = `Unhappy after visit: ${body.slice(0, 120)}`;
        await logMessage({ salonId: salon.id, direction: "out", clientPhone: from, body: reply, needsOwner: true, ownerNote: note });
        await notifyOwner(salon, from, note);
        twiml.message(reply);
        return twimlResponse(twiml.toString());
      }
    }

    const ai = await generateReply(salon, body);
    await logMessage({
      salonId: salon.id,
      direction: "out",
      clientPhone: from,
      body: ai.reply,
      needsOwner: ai.needsOwner,
      ownerNote: ai.ownerNote || undefined,
    });
    if (ai.needsOwner) await notifyOwner(salon, from, ai.ownerNote || body.slice(0, 120));

    twiml.message(ai.reply);
    return twimlResponse(twiml.toString());
  } catch (error) {
    console.error("[sms] Webhook error:", error);
    // Empty TwiML: Twilio sends nothing rather than an error text to the client.
    return twimlResponse(twiml.toString());
  }
}
