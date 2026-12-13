import type { Metadata } from "next";
import { IndustryLanding, type LandingCopy } from "@/components/industry-landing";

export const metadata: Metadata = {
  title: "Northfield Labs · Missed-call text-back for salons",
  description:
    "When you miss a call, Northfield Labs texts the client back and answers questions about your prices and hours. First month free.",
};

const COPY: LandingCopy = {
  eyebrow: "Missed-call text-back for salons",
  headline: "Never lose a client to a missed call",
  lead: "Northfield Labs texts callers back when you can't pick up, and answers their questions about your prices and hours.",
  chat: {
    initials: "DS",
    name: "Demo Salon",
    first: "Hi, sorry we missed your call at Demo Salon. How can we help? You can book online: demosalon.example/book",
    question: "How much is a men's haircut?",
    answer: "A men's haircut is $35 and takes about 30 minutes. We're open today until 6 PM.",
  },
  why: [
    {
      title: "You can't stop mid-cut",
      text: "A client is in the chair, so the phone rings out. The caller is still waiting for an answer.",
    },
    {
      title: "Callers don't wait",
      text: "Many people who reach voicemail don't leave a message. They just call the next salon.",
    },
    {
      title: "Calling back takes time",
      text: "After the last client you still have to clean the station, close the till and call back every missed number.",
    },
  ],
  steps: [
    {
      title: "A client calls while you're busy",
      text: "You miss the call while you work. Northfield Labs texts the client right away, so they don't call another salon.",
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
  faq: [
    {
      q: "Does it book appointments for me?",
      a: "No. It sends clients your own booking link and answers their questions. You keep the booking app you use now.",
    },
    {
      q: "How much does it cost?",
      a: "The first month is free. After that it's $49 a month. There is no contract, so you can stop any time.",
    },
    {
      q: "How long does setup take?",
      a: "About 2 to 3 weeks, because the phone carriers must approve the texting number. We do the setup for you. You only send us your prices, hours and booking link.",
    },
    {
      q: "Does it work for a one-chair salon?",
      a: "Yes. It's made for small salons where nobody is free to pick up the phone.",
    },
    {
      q: "What if the AI can't answer?",
      a: "It sends the question to you, for example a cancellation or a color correction. You can also pause the AI any time.",
    },
    {
      q: "Can it help me get reviews and bring old clients back?",
      a: "Yes, for $19 a month more. From your dashboard you can text a client your review link, or send a come-back text to a client you haven't seen in 6 weeks. You choose who gets it, one tap per client, and nobody gets the same text twice in 90 days.",
    },
  ],
};

export default function LandingPage() {
  return <IndustryLanding copy={COPY} />;
}
