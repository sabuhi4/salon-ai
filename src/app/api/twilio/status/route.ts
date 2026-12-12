import { z } from "zod";
import { getSalonByNumber } from "@/lib/db";
import { reportFailedMissedCall, STATUS_PATH } from "@/lib/missed-call";
import { formToParams, isValidTwilioRequest } from "@/lib/twilio";

const FAILED = new Set(["failed", "undelivered"]);

// Twilio reports here what happened to each missed-call text. Landlines and carrier blocks fail only after the send.
export async function POST(request: Request): Promise<Response> {
  try {
    const { search, searchParams } = new URL(request.url);
    const params = formToParams(await request.formData());

    if (!isValidTwilioRequest(request.headers.get("x-twilio-signature"), `${STATUS_PATH}${search}`, params)) {
      return new Response("Invalid Twilio signature", { status: 403 });
    }

    const messageId = z.uuid().safeParse(searchParams.get("message"));
    if (messageId.success && FAILED.has(params.MessageStatus ?? "")) {
      const salon = await getSalonByNumber(params.From ?? "");
      if (salon) {
        console.error(`[status] Missed-call text ${params.MessageStatus}, code ${params.ErrorCode ?? "none"}`);
        await reportFailedMissedCall(salon, messageId.data);
      }
    }
  } catch (error) {
    console.error("[status] Webhook error:", error);
  }
  return new Response(null, { status: 204 });
}
