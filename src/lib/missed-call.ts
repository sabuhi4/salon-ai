import { markMissedCallTextFailed } from "@/lib/db";
import type { Salon } from "@/lib/salon";
import { sendSms } from "@/lib/twilio";

export const STATUS_PATH = "/api/twilio/status";

// The missed-call text did not arrive: flag it in the inbox and text the owner, once per call.
export const reportFailedMissedCall = async (salon: Salon, messageId: string): Promise<void> => {
  const caller = await markMissedCallTextFailed(salon.id, messageId);
  if (!caller || !salon.ownerPhone) return;
  const body = `[${salon.name}] You missed a call from ${caller}. Our text did not reach them, please call them back.`;
  const result = await sendSms({ from: salon.twilioNumber, to: salon.ownerPhone, body });
  if (!result.ok) console.error("[missed-call] Owner alert failed:", result.error);
};
