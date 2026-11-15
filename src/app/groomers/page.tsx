import type { Metadata } from "next";
import { IndustryLanding, type LandingCopy } from "@/components/industry-landing";

export const metadata: Metadata = {
  title: "Salon AI · Missed-call text-back for dog groomers",
  description:
    "When you miss a call with a dog on the table, Salon AI texts the pet parent back and answers questions about your prices and hours. First month free.",
};

const COPY: LandingCopy = {
  headline: "Never lose a pet parent to a missed call",
  lead: "When you have a dog on the table and can't pick up, Salon AI texts the caller back and answers their questions about your prices and hours.",
  chat: {
    initials: "DG",
    name: "Demo Grooming",
    first: "Hi, sorry we missed your call at Demo Grooming. How can we help? You can book online: demogrooming.example/book",
    question: "How much is a full groom for a small dog?",
    answer: "A full groom for a small dog is $75 and takes about 2 hours. We have openings this Thursday.",
  },
  videoNote: "The video shows a hair salon. It works the same way for a grooming shop.",
  steps: [
    {
      title: "A pet parent calls while you groom",
      text: "Your hands are busy and you miss the call. Salon AI texts them right away, so they don't call another groomer.",
      missedCall: true,
    },
    {
      title: "The AI answers by text",
      text: "It answers questions about prices, hours and booking from your own shop info, day or night.",
    },
    {
      title: "Hard questions go to you",
      text: "When the AI can't help, like a dog with special needs, it sends the question to you.",
    },
  ],
  priceNote: "For small grooming shops and mobile groomers. Setup is included, no contract, stop any time.",
};

export default function GroomersPage() {
  return <IndustryLanding copy={COPY} />;
}
