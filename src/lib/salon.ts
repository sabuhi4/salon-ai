import { z } from "zod";

export type Service = Readonly<{ id: string; name: string; price: string; minutes: number }>;

export type Salon = Readonly<{
  id: string;
  name: string;
  address: string;
  bookingUrl: string;
  ownerPhone: string | null;
  hours: readonly string[];
  services: readonly Service[];
  notes: readonly string[];
  aiPaused: boolean;
}>;

// Shape of a `salons` row joined with its `services`, as returned by Supabase.
export const SalonRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  address: z.string(),
  booking_url: z.string(),
  owner_phone: z.string().nullable(),
  hours: z.array(z.string()),
  notes: z.array(z.string()),
  ai_paused: z.boolean(),
  services: z.array(z.object({ id: z.string(), name: z.string(), price: z.string(), minutes: z.number() })),
});

export const SALON_SELECT = "id, name, address, booking_url, owner_phone, hours, notes, ai_paused, services(id, name, price, minutes)";

export const toSalon = (row: z.infer<typeof SalonRowSchema>): Salon => ({
  id: row.id,
  name: row.name,
  address: row.address,
  bookingUrl: row.booking_url,
  ownerPhone: row.owner_phone,
  hours: row.hours,
  notes: row.notes,
  aiPaused: row.ai_paused,
  services: [...row.services].sort((a, b) => a.name.localeCompare(b.name)),
});

// The nightly summary counts missed calls by this prefix.
export const MISSED_CALL_PREFIX = "Hi! Sorry we missed your call";

export const missedCallText = (salon: Salon): string =>
  `${MISSED_CALL_PREFIX} at ${salon.name}. ` +
  (salon.bookingUrl ? `You can book here: ${salon.bookingUrl} or reply ` : "Reply ") +
  `to this text with any question. Reply STOP to opt out.`;

export const salonInfoText = (salon: Salon): string =>
  [
    `Name: ${salon.name}`,
    `Address: ${salon.address || "(not set)"}`,
    `Booking link: ${salon.bookingUrl || "(none — ask the client to call)"}`,
    `Hours:\n${salon.hours.map((h) => `- ${h}`).join("\n") || "- (not set)"}`,
    `Services:\n${salon.services.map((s) => `- ${s.name}: ${s.price} (${s.minutes} min)`).join("\n") || "- (not set)"}`,
    `Other info:\n${salon.notes.map((n) => `- ${n}`).join("\n") || "- (none)"}`,
  ].join("\n\n");
