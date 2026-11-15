import type { Metadata } from "next";
import { IndustryLanding, type LandingCopy } from "@/components/industry-landing";

export const metadata: Metadata = {
  title: "Salon AI · Missed-call text-back for salons",
  description:
    "When you miss a call, Salon AI texts the client back and answers questions about your prices and hours. First month free.",
};

const COPY: LandingCopy = {
  headline: "Never lose a client to a missed call",
  lead: "Salon AI texts callers back when you can't pick up, and answers their questions about your prices and hours.",
  chat: {
    initials: "DS",
    name: "Demo Salon",
    first: "Hi, sorry we missed your call at Demo Salon. How can we help? You can book online: demosalon.example/book",
    question: "How much is a men's haircut?",
    answer: "A men's haircut is $35 and takes about 30 minutes. We're open today until 7 PM.",
  },
  steps: [
    {
      title: "A client calls while you're busy",
      text: "You miss the call while you work. Salon AI texts the client right away, so they don't call another salon.",
      missedCall: true,
    },
    {
      title: "The AI answers by text",
      text: "It answers questions about prices, hours and booking from your own salon info, day or night.",
    },
    {
      title: "Hard questions go to you",
      text: "When the AI can't help, like a cancellation, it sends the question to you.",
    },
  ],
  priceNote: "For small salons. Setup is included, no contract, stop any time.",
};

export default function LandingPage() {
  return <IndustryLanding copy={COPY} />;
}
