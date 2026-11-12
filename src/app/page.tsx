import { BellRing, MessageCircle, MessageSquareReply, PhoneMissed } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Salon AI · Missed-call text-back for salons",
  description:
    "When you miss a call, Salon AI texts the client back and answers questions about your prices and hours. First month free.",
};

// The profile link works in every browser and app; ig.me DM links fail on desktop web.
const INSTAGRAM_DM_URL = "https://www.instagram.com/northfieldlabs.ai/";

const STEPS = [
  {
    icon: PhoneMissed,
    title: "A client calls, you're busy",
    text: "You miss the call while you work. Salon AI texts the client right away, so they don't call another salon.",
  },
  {
    icon: MessageSquareReply,
    title: "AI answers by text",
    text: "It answers questions about prices, hours and booking from your own salon info, day or night.",
  },
  {
    icon: BellRing,
    title: "Hard questions go to you",
    text: "When the AI can't help, like a cancellation, it sends the question to you.",
  },
] as const;

const InstagramButton = () => (
  <a
    href={INSTAGRAM_DM_URL}
    target="_blank"
    rel="noopener noreferrer"
    className={buttonVariants({ size: "lg", className: "h-11 px-5 text-base" })}
  >
    <MessageCircle /> Message us on Instagram
  </a>
);

export default function LandingPage() {
  return (
    <div className="flex flex-1 flex-col bg-muted/40">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-4">
          <Brand href="/" />
          <Link href="/login" className={buttonVariants({
              variant: "ghost",
              size: "lg",
              className: "relative after:absolute after:inset-x-0 after:-inset-y-1",
            })}>
            Log in
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-4 py-12">
        <section className="flex flex-col items-center gap-4 text-center">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Never lose a client to a missed call
          </h1>
          <p className="max-w-xl text-muted-foreground text-pretty">
            Salon AI texts callers back when you can&apos;t pick up, and answers their questions about your
            prices and hours.
          </p>
          <InstagramButton />
          <p className="text-sm font-medium text-primary">First month free</p>
        </section>

        <section aria-labelledby="demo-title" className="flex flex-col gap-3">
          <h2 id="demo-title" className="font-heading text-xl font-semibold tracking-tight">
            See it in one minute
          </h2>
          <video
            controls
            muted
            playsInline
            preload="metadata"
            poster="/demo/salon-ai-demo-poster.jpg"
            aria-label="Demo: a missed call gets a text, the AI answers a price question, and a cancellation goes to the owner"
            className="aspect-video w-full rounded-xl bg-background outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
          >
            <source src="/demo/salon-ai-demo.mp4" type="video/mp4" />
            Your browser can&apos;t play this video.
          </video>
        </section>

        <section aria-labelledby="how-title" className="flex flex-col gap-3">
          <h2 id="how-title" className="font-heading text-xl font-semibold tracking-tight">
            How it works
          </h2>
          <ol className="grid gap-3 sm:grid-cols-3">
            {STEPS.map((step) => (
              <li key={step.title}>
                <Card className="h-full">
                  <CardHeader>
                    <step.icon className="size-5 text-primary" aria-hidden />
                    <CardTitle>{step.title}</CardTitle>
                    <CardDescription className="text-pretty">{step.text}</CardDescription>
                  </CardHeader>
                </Card>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="price-title">
          <Card>
            <CardHeader>
              <CardTitle id="price-title" className="text-xl">
                Simple price
              </CardTitle>
              <CardDescription>For small salons. Setup is included.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-start gap-4">
              <p className="text-base">
                <span className="font-semibold">First month free</span>, then $49/month. No contract, stop any time.
              </p>
              <InstagramButton />
            </CardContent>
          </Card>
        </section>

        <SiteFooter />
      </main>
    </div>
  );
}
