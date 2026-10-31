import twilio from "twilio";
import { generateReply } from "@/lib/ai";
import { getEnv } from "@/lib/env";
import { demoSalon } from "@/lib/salon";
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

const notifyOwner = async (from: string, note: string): Promise<void> => {
  const owner = getEnv().OWNER_PHONE;
  if (!owner) {
    console.warn("[sms] Hand-off needed but OWNER_PHONE is not set:", note);
    return;
  }
  const result = await sendSms(owner, `[${demoSalon.name}] Client ${from} needs you: ${note}`);
  if (!result.ok) console.error("[sms] Owner alert failed:", result.error);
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

    if (!body || isKeyword(body)) return twimlResponse(twiml.toString());

    const ai = await generateReply(demoSalon, body);
    if (ai.needsOwner) await notifyOwner(from, ai.ownerNote || body.slice(0, 120));

    twiml.message(ai.reply);
    return twimlResponse(twiml.toString());
  } catch (error) {
    console.error("[sms] Webhook error:", error);
    // Empty TwiML: Twilio sends nothing rather than an error text to the client.
    return twimlResponse(twiml.toString());
  }
}
