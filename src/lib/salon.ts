// Demo salon used until salons are stored in Supabase.
export type Service = Readonly<{ name: string; price: string; minutes: number }>;

export type Salon = Readonly<{
  name: string;
  address: string;
  bookingUrl: string;
  hours: readonly string[];
  services: readonly Service[];
  notes: readonly string[];
}>;

export const demoSalon: Salon = {
  name: "Demo Salon",
  address: "123 Main St, Boston, MA 02108",
  bookingUrl: "https://example.com/book",
  hours: [
    "Monday: closed",
    "Tuesday–Friday: 10am–7pm",
    "Saturday: 9am–5pm",
    "Sunday: closed",
  ],
  services: [
    { name: "Women's haircut", price: "$65", minutes: 60 },
    { name: "Men's haircut", price: "$35", minutes: 30 },
    { name: "Kids' haircut (under 12)", price: "$25", minutes: 30 },
    { name: "Blow dry", price: "$45", minutes: 45 },
    { name: "Full color", price: "from $120", minutes: 120 },
    { name: "Highlights", price: "from $150", minutes: 150 },
  ],
  notes: [
    "Walk-ins welcome when a stylist is free, but booking is best.",
    "Free street parking nearby.",
    "Cash and all major cards accepted.",
  ],
};

export const missedCallText = (salon: Salon): string =>
  `Hi! Sorry we missed your call at ${salon.name}. ` +
  `You can book here: ${salon.bookingUrl} or reply to this text with any question. ` +
  `Reply STOP to opt out.`;

export const salonInfoText = (salon: Salon): string =>
  [
    `Name: ${salon.name}`,
    `Address: ${salon.address}`,
    `Booking link: ${salon.bookingUrl}`,
    `Hours:\n${salon.hours.map((h) => `- ${h}`).join("\n")}`,
    `Services:\n${salon.services.map((s) => `- ${s.name}: ${s.price} (${s.minutes} min)`).join("\n")}`,
    `Other info:\n${salon.notes.map((n) => `- ${n}`).join("\n")}`,
  ].join("\n\n");
