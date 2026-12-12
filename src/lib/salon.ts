import { z } from "zod";

export type Service = Readonly<{ id: string; name: string; price: string; minutes: number }>;

export type Salon = Readonly<{
  id: string;
  name: string;
  address: string;
  bookingUrl: string;
  ownerPhone: string | null;
  // The salon's own number: every text to its clients must go out from it.
  twilioNumber: string | null;
  hours: readonly string[];
  services: readonly Service[];
  notes: readonly string[];
  aiPaused: boolean;
  missedCallText: string;
  reviewUrl: string;
}>;

// Shape of a `salons` row joined with its `services`, as returned by Supabase.
export const SalonRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  address: z.string(),
  booking_url: z.string(),
  owner_phone: z.string().nullable(),
  twilio_number: z.string().nullable(),
  hours: z.array(z.string()),
  notes: z.array(z.string()),
  ai_paused: z.boolean(),
  missed_call_text: z.string(),
  review_url: z.string(),
  services: z.array(z.object({ id: z.string(), name: z.string(), price: z.string(), minutes: z.number() })),
});

export const SALON_SELECT = "id, name, address, booking_url, owner_phone, twilio_number, hours, notes, ai_paused, missed_call_text, review_url, services(id, name, price, minutes)";

export const toSalon = (row: z.infer<typeof SalonRowSchema>): Salon => ({
  id: row.id,
  name: row.name,
  address: row.address,
  bookingUrl: row.booking_url,
  ownerPhone: row.owner_phone,
  twilioNumber: row.twilio_number,
  hours: row.hours,
  notes: row.notes,
  aiPaused: row.ai_paused,
  missedCallText: row.missed_call_text,
  reviewUrl: row.review_url,
  services: [...row.services].sort((a, b) => a.name.localeCompare(b.name)),
});

// Carriers require an opt-out line, so it ends every missed-call text.
export const STOP_LINE = "Reply STOP to opt out.";
export const MISSED_CALL_MAX = 300;
const ENDS_WITH_STOP = /reply stop to opt out\.?$/i;

type MissedCallSalon = Pick<Salon, "name" | "bookingUrl" | "missedCallText">;

// Owner's own text plus the STOP line, or the default text when the owner left it empty.
// Pure, so the dashboard preview shows exactly what the voice webhook sends.
export const buildMissedCallText = (salon: MissedCallSalon): string => {
  const custom = salon.missedCallText.trim();
  if (custom) return ENDS_WITH_STOP.test(custom) ? custom : `${custom} ${STOP_LINE}`;
  return (
    `Hi! Sorry we missed your call at ${salon.name}. ` +
    (salon.bookingUrl ? `You can book here: ${salon.bookingUrl} or reply ` : "Reply ") +
    `to this text with any question. ${STOP_LINE}`
  );
};

export const salonInfoText = (salon: Salon): string =>
  [
    `Name: ${salon.name}`,
    `Address: ${salon.address || "(not set)"}`,
    `Booking link: ${salon.bookingUrl || "(none — ask the client to call)"}`,
    `Hours:\n${salon.hours.map((h) => `- ${h}`).join("\n") || "- (not set)"}`,
    `Services:\n${salon.services.map((s) => `- ${s.name}: ${s.price} (${s.minutes} min)`).join("\n") || "- (not set)"}`,
    `Other info:\n${salon.notes.map((n) => `- ${n}`).join("\n") || "- (none)"}`,
  ].join("\n\n");
