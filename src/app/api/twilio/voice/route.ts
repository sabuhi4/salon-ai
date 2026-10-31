import twilio from "twilio";
import { demoSalon, missedCallText } from "@/lib/salon";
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
    const voice = new twilio.twiml.VoiceResponse();

    if (isE164(caller)) {
      const result = await sendSms(caller, missedCallText(demoSalon));
      if (!result.ok) console.error("[voice] SMS failed:", result.error);
      voice.say(`Sorry we missed your call. We just sent you a text from ${demoSalon.name}.`);
    } else {
      // Hidden or invalid caller ID: nothing to text back.
      voice.say(`Sorry we missed your call. Please call ${demoSalon.name} again later.`);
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
