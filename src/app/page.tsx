import { MessageCircle, PhoneMissed } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Salon AI · Missed-call text-back for salons",
  description:
    "When you miss a call, Salon AI texts the client back and answers questions about your prices and hours. First month free.",
};

// The profile link works in every browser and app; ig.me DM links fail on desktop web.
const INSTAGRAM_DM_URL = "https://www.instagram.com/northfieldlabs.ai/";

const STEPS = [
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
] as const;

// Signature detail: the missed call that starts every conversation.
const MissedCallTag = () => (
  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground tabular-nums">
    <PhoneMissed className="size-3.5 text-destructive" strokeWidth={1.5} aria-hidden />
    Missed call · 2:14 PM
  </span>
);

const InstagramButton = () => (
  <a
    href={INSTAGRAM_DM_URL}
    target="_blank"
    rel="noopener noreferrer"
    className={buttonVariants({ size: "lg", className: "h-11 px-5 text-base" })}
  >
    <MessageCircle strokeWidth={1.5} /> Message us on Instagram
  </a>
);

const Bubble = ({ from, children }: { from: "salon" | "client"; children: ReactNode }) => (
  <p
    className={
      from === "salon"
        ? "max-w-[85%] self-start rounded-2xl rounded-bl-md bg-muted px-3 py-2 text-[13px] leading-snug"
        : "max-w-[85%] self-end rounded-2xl rounded-br-md bg-primary px-3 py-2 text-[13px] leading-snug text-primary-foreground"
    }
  >
    {children}
  </p>
);

// The moment: the real conversation the product creates, built in code with demo data.
const PhonePreview = () => (
  <div
    aria-label="Example text conversation after a missed call"
    role="img"
    className="mx-auto w-full max-w-[300px] rounded-[44px] bg-foreground p-3 shadow-[0_24px_48px_-16px_rgb(31_27_22/0.35)]"
  >
    <div className="flex min-h-[500px] flex-col overflow-hidden rounded-[32px] bg-card">
      <div className="flex flex-col items-center gap-1 border-b px-4 pt-6 pb-3">
        <span className="flex size-9 items-center justify-center rounded-full bg-muted text-xs font-medium">DS</span>
        <span className="text-xs font-medium">Demo Salon</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 px-3 py-4">
        <div className="self-center pb-2">
          <MissedCallTag />
        </div>
        <Bubble from="salon">
          Hi, sorry we missed your call at Demo Salon. How can we help? You can book online: demosalon.example/book
        </Bubble>
        <Bubble from="client">How much is a men&apos;s haircut?</Bubble>
        <Bubble from="salon">
          A men&apos;s haircut is $35 and takes about 30 minutes. We&apos;re open today until 7 PM.
        </Bubble>
        <span className="self-start pl-1 font-mono text-[11px] text-muted-foreground">AI reply · 2:15 PM</span>
      </div>
    </div>
  </div>
);

export default function LandingPage() {
  return (
    <div className="landing flex flex-1 flex-col bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-6">
          <Brand href="/" />
          <Link
            href="/login"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Log in
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-24 px-6 py-16 sm:py-24">
        <section className="grid items-center gap-12 md:grid-cols-[1fr_auto] md:gap-16">
          <div className="flex flex-col items-start gap-6">
            <h1 className="font-heading text-4xl font-medium tracking-tight text-balance sm:text-5xl">
              Never lose a client to a missed call
            </h1>
            <p className="max-w-md text-lg text-muted-foreground text-pretty">
              Salon AI texts callers back when you can&apos;t pick up, and answers their questions about your
              prices and hours.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <InstagramButton />
              <span className="text-sm text-muted-foreground">First month free</span>
            </div>
          </div>
          <PhonePreview />
        </section>

        <section aria-labelledby="demo-title" className="flex flex-col gap-8">
          <h2 id="demo-title" className="font-heading text-2xl font-medium tracking-tight">
            See it in one minute
          </h2>
          <video
            controls
            muted
            playsInline
            preload="metadata"
            poster="/demo/salon-ai-demo-poster.jpg"
            aria-label="Demo: a missed call gets a text, the AI answers a price question, and a cancellation goes to the owner"
            className="aspect-video w-full rounded-2xl bg-card outline outline-1 -outline-offset-1 outline-black/10"
          >
            <source src="/demo/salon-ai-demo.mp4" type="video/mp4" />
            Your browser can&apos;t play this video.
          </video>
        </section>

        <section aria-labelledby="how-title" className="flex flex-col gap-8">
          <h2 id="how-title" className="font-heading text-2xl font-medium tracking-tight">
            How it works
          </h2>
          <ol className="grid gap-8 sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-2 border-t pt-4">
                <span className="font-mono text-sm text-muted-foreground tabular-nums">0{i + 1}</span>
                <h3 className="font-medium">{step.title}</h3>
                <p className="text-sm text-muted-foreground text-pretty">{step.text}</p>
                {"missedCall" in step && (
                  <div className="pt-1">
                    <MissedCallTag />
                  </div>
                )}
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="price-title"
          className="flex flex-col gap-6 rounded-2xl border bg-card p-8 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex flex-col gap-2">
            <h2 id="price-title" className="font-heading text-2xl font-medium tracking-tight">
              $49 a month, first month free
            </h2>
            <p className="text-muted-foreground">For small salons. Setup is included, no contract, stop any time.</p>
          </div>
          <InstagramButton />
        </section>

        <SiteFooter />
      </main>
    </div>
  );
}
