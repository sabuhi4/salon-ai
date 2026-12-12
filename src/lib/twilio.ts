import twilio from "twilio";
import { getEnv } from "@/lib/env";

type SendResult = { ok: true; sid: string } | { ok: false; error: string; code?: number };

const E164 = /^\+[1-9]\d{6,14}$/;

export const isE164 = (phone: string): boolean => E164.test(phone);

const getClient = () => {
  const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN } = getEnv();
  return twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
};

// Twilio signs each webhook with the full public URL + form params.
export const isValidTwilioRequest = (
  signature: string | null,
  path: string,
  params: Record<string, string>,
): boolean => {
  if (!signature) return false;
  const { TWILIO_AUTH_TOKEN, PUBLIC_BASE_URL } = getEnv();
  const url = new URL(path, PUBLIC_BASE_URL).toString();
  return twilio.validateRequest(TWILIO_AUTH_TOKEN, signature, url, params);
};

export const formToParams = (form: FormData): Record<string, string> =>
  Object.fromEntries(
    [...form.entries()].filter((entry): entry is [string, string] => typeof entry[1] === "string"),
  );

type Sms = Readonly<{
  // The salon's own Twilio number, so replies come back to the right salon.
  from: string | null;
  to: string;
  body: string;
  // Path Twilio calls with the delivery result.
  statusPath?: string;
}>;

export const sendSms = async ({ from, to, body, statusPath }: Sms): Promise<SendResult> => {
  if (!from) return { ok: false, error: "The salon has no Twilio number." };
  try {
    const message = await getClient().messages.create({
      to,
      from,
      body,
      ...(statusPath ? { statusCallback: new URL(statusPath, getEnv().PUBLIC_BASE_URL).toString() } : {}),
    });
    return { ok: true, sid: message.sid };
  } catch (error) {
    // Twilio's RestException carries a numeric code (e.g. 21610 = recipient replied STOP).
    const code = typeof error === "object" && error !== null && "code" in error && typeof error.code === "number" ? error.code : undefined;
    return { ok: false, error: error instanceof Error ? error.message : String(error), code };
  }
};
