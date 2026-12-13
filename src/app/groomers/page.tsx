import type { Metadata } from "next";
import { IndustryLanding, type LandingCopy } from "@/components/industry-landing";

export const metadata: Metadata = {
  title: "Northfield Labs · Missed-call text-back for dog groomers",
  description:
    "When you miss a call with a dog on the table, Northfield Labs texts the pet parent back and answers questions about your prices and hours. First month free.",
};

const COPY: LandingCopy = {
  eyebrow: "Missed-call text-back for dog groomers",
  headline: "Never lose a pet parent to a missed call",
  lead: "When you have a dog on the table and can't pick up, Northfield Labs texts the caller back and answers their questions about your prices and hours.",
  chat: {
    initials: "DG",
    name: "Demo Grooming",
    first: "Hi, sorry we missed your call at Demo Grooming. How can we help? You can book online: demogrooming.example/book",
    question: "How much is a full groom for a small dog?",
    answer: "A full groom for a small dog is $75 and takes about 2 hours. We have openings this Thursday.",
  },
  videoNote: "The video shows a hair salon. It works the same way for a grooming shop.",
  why: [
    {
      title: "You can't stop mid-groom",
      text: "A dog is on the table, so the phone rings out. The pet parent is still waiting for an answer.",
    },
    {
      title: "Pet parents don't wait",
      text: "A new pet parent who reaches voicemail often hangs up and calls the next groomer on the map.",
    },
    {
      title: "Calling back takes time",
      text: "After the last dog goes home you still have to dry the tub, clean up and call back every missed number.",
    },
  ],
  steps: [
    {
      title: "A pet parent calls while you groom",
      text: "Your hands are busy and you miss the call. Northfield Labs texts them right away, so they don't call another groomer.",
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
  faq: [
    {
      q: "Will it put dogs in my schedule?",
      a: "No. It sends pet parents your own booking link and answers their questions. Your grooming schedule stays where it is.",
    },
    {
      q: "How much does it cost?",
      a: "The first month is free. After that it's $49 a month for the whole shop or van. No contract, stop any time.",
    },
    {
      q: "How long does setup take?",
      a: "About 2 to 3 weeks, because the phone carriers must approve the texting number. We do the setup for you. You only send us your prices, hours and booking link.",
    },
    {
      q: "Does it work for a mobile groomer?",
      a: "Yes. It's made for small shops and vans where nobody is free to pick up the phone.",
    },
    {
      q: "What if the AI can't answer?",
      a: "It sends the question to you, for example a dog with special needs. You can also pause the AI any time.",
    },
    {
      q: "Can it help me get reviews and bring old clients back?",
      a: "Yes, for $19 a month more. From your dashboard you can text a pet parent your review link, or send a come-back text to a pet parent you haven't seen in 6 weeks. You choose who gets it, one tap per pet parent, and nobody gets the same text twice in 90 days.",
    },
  ],
};

export default function GroomersPage() {
  return <IndustryLanding copy={COPY} />;
}
