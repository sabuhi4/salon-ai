import twilio from "twilio";
import { getSalonByNumber, logMessage } from "@/lib/db";
import { buildMissedCallText } from "@/lib/salon";
import { formToParams, isE164, isValidTwilioRequest, sendSms } from "@/lib/twilio";

const PATH = "/api/twilio/voice";

const twimlResponse = (twiml: string, status = 200): Response =>
  new Response(twiml, { status, headers: { "Content-Type": "text/xml" } });

// The salon forwards unanswered calls to our Twilio number, so every call here is a missed call.
export async function POST(request: Request): Promise<Response> {
  try {
    const params = formToParams(await request.formData());

    if (!isValidTwilioRequest(request.headers.get("x-twilio-signature"), PATH, params)) {
      return new Response("Invalid Twilio signature", { status: 403 });
    }

    const caller = params.From ?? "";
    const salon = await getSalonByNumber(params.To ?? "");
    const voice = new twilio.twiml.VoiceResponse();

    if (!salon) {
      console.error("[voice] No salon for number:", params.To);
      voice.say("Sorry, this number is not in service.");
    } else if (isE164(caller)) {
      const text = buildMissedCallText(salon);
      const result = await sendSms(caller, text);
      if (!result.ok) console.error("[voice] SMS failed:", result.error);
      await logMessage({ salonId: salon.id, direction: "out", clientPhone: caller, body: text, missedCall: true });
      voice.say(`Sorry we missed your call. We just sent you a text from ${salon.name}.`);
    } else {
      // Hidden or invalid caller ID: nothing to text back.
      voice.say(`Sorry we missed your call. Please call ${salon.name} again later.`);
    }

    voice.hangup();
    return twimlResponse(voice.toString());
  } catch (error) {
    console.error("[voice] Webhook error:", error);
    const fallback = new twilio.twiml.VoiceResponse();
    fallback.say("Sorry, something went wrong. Please call again later.");
    fallback.hangup();
    return twimlResponse(fallback.toString());
  }
}
