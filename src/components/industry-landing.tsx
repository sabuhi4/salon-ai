import { Mail, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/components/brand";
import { LandingFooter } from "@/components/landing-footer";
import { MissedCallTag as Tag } from "@/components/missed-call-tag";
import { buttonVariants } from "@/components/ui/button";
import { OFFER_URL } from "@/lib/site";
import { cn } from "cn";

// One landing layout, one copy object per industry (/ = salons, /groomers = dog groomers).
export type LandingCopy = {
  eyebrow: string;
  headline: string;
  lead: string;
  chat: { initials: string; name: string; first: string; question: string; answer: string };
  videoNote?: string;
  why: readonly { title: string; text: string }[];
  steps: readonly { title: string; text: string; missedCall?: boolean }[];
  priceNote: string;
  faq: readonly { q: string; a: string }[];
};

const EMAIL = "northfieldlabs.ai@gmail.com";
const TRUST = ["No contract", "Stop any time", "We set it up for you"] as const;

// The profile link works in every browser and app; ig.me DM links fail on desktop web.
const INSTAGRAM_DM_URL = "https://www.instagram.com/northfieldlabs.ai/";


// Signature detail: the missed call that starts every conversation.
const MissedCallTag = () => <Tag time="2:14 PM" />;

const InstagramButton = ({ className = "" }: { className?: string }) => (
  <a
    href={INSTAGRAM_DM_URL}
    target="_blank"
    rel="noopener noreferrer"
    className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-base", className)}
  >
    <MessageCircle strokeWidth={1.5} /> Message us on Instagram
  </a>
);

const EmailLink = () => (
  <a
    href={`mailto:${EMAIL}?subject=Salon%20AI%20free%20month`}
    className="inline-flex items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
  >
    <Mail className="size-4" strokeWidth={1.5} /> or email {EMAIL}
  </a>
);

const Bubble = ({ from, children }: { from: "business" | "client"; children: ReactNode }) => (
  <p
    className={
      from === "business"
        ? "max-w-[85%] self-start rounded-2xl rounded-bl-md bg-muted px-3 py-2 text-[13px] leading-snug"
        : "max-w-[85%] self-end rounded-2xl rounded-br-md bg-primary px-3 py-2 text-[13px] leading-snug text-primary-foreground"
    }
  >
    {children}
  </p>
);

// The moment: the real conversation the product creates, built in code with demo data.
const PhonePreview = ({ chat }: { chat: LandingCopy["chat"] }) => (
  <div
    aria-label="Example text conversation after a missed call"
    role="img"
    className="mx-auto w-full max-w-[300px] rounded-[44px] bg-foreground p-3 shadow-[0_24px_48px_-16px_rgb(31_27_22/0.35)]"
  >
    <div className="flex min-h-[500px] flex-col overflow-hidden rounded-[32px] bg-card">
      <div className="flex flex-col items-center gap-1 border-b px-4 pt-6 pb-3">
        <span className="flex size-9 items-center justify-center rounded-full bg-muted text-xs font-medium">
          {chat.initials}
        </span>
        <span className="text-xs font-medium">{chat.name}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 px-3 py-4">
        <div className="self-center pb-2">
          <MissedCallTag />
        </div>
        <Bubble from="business">{chat.first}</Bubble>
        <Bubble from="client">{chat.question}</Bubble>
        <Bubble from="business">{chat.answer}</Bubble>
        <span className="self-start pl-1 font-mono text-[11px] text-muted-foreground">AI reply · 2:15 PM</span>
      </div>
    </div>
  </div>
);

export function IndustryLanding({ copy }: { copy: LandingCopy }) {
  return (
    <div className="warm flex flex-1 flex-col bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-6">
          <Brand href="/" />
          <nav aria-label="Main" className="flex items-center gap-5 text-sm text-muted-foreground">
            <a href="#websites" className="py-2 transition-colors hover:text-foreground">
              Websites
            </a>
            <Link href="/login" className="py-2 transition-colors hover:text-foreground">
              Log in
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-24 px-6 py-16 sm:py-24">
        <section className="grid items-center gap-12 md:grid-cols-[1fr_auto] md:gap-16">
          <div className="flex flex-col items-start gap-6">
            <p className="font-mono text-sm text-primary">{copy.eyebrow}</p>
            <h1 className="-mt-3 font-heading text-4xl font-medium tracking-tight text-balance sm:text-5xl">
              {copy.headline}
            </h1>
            <p className="max-w-md text-lg text-muted-foreground text-pretty">
              {copy.lead}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <InstagramButton />
              <a
                href="#demo-title"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 border-foreground/25 px-5 text-base")}
              >
                See how it works
              </a>
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <li className="font-medium text-foreground">First month free</li>
              {TRUST.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <EmailLink />
          </div>
          <PhonePreview chat={copy.chat} />
        </section>

        <section aria-labelledby="why-title" className="flex flex-col gap-8">
          <h2 id="why-title" className="font-heading text-2xl font-medium tracking-tight">
            Every missed call can be a lost booking
          </h2>
          <ul className="grid gap-4 sm:grid-cols-3">
            {copy.why.map((item) => (
              <li key={item.title} className="flex flex-col gap-2 rounded-2xl border bg-card p-6">
                <h3 className="font-medium">{item.title}</h3>
                <p className="text-muted-foreground text-pretty">{item.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="demo-title" className="flex scroll-mt-8 flex-col gap-8">
          <h2 id="demo-title" className="font-heading text-2xl font-medium tracking-tight">
            See it in one minute
          </h2>
          {copy.videoNote && <p className="-mt-4 text-sm text-muted-foreground">{copy.videoNote}</p>}
          <video
            controls
            muted
            playsInline
            preload="metadata"
            poster="/demo/northfield-labs-demo-poster.jpg"
            aria-label="Demo: a missed call gets a text, the AI answers a price question, a cancellation goes to the owner, and the owner changes a price"
            className="aspect-video w-full rounded-2xl bg-card outline outline-1 -outline-offset-1 outline-black/10"
          >
            <source src="/demo/northfield-labs-demo.mp4" type="video/mp4" />
            Your browser can&apos;t play this video.
          </video>
        </section>

        <section aria-labelledby="how-title" className="flex flex-col gap-8">
          <h2 id="how-title" className="font-heading text-2xl font-medium tracking-tight">
            How it works
          </h2>
          <ol className="grid gap-8 sm:grid-cols-3">
            {copy.steps.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-2 border-t pt-4">
                <span className="font-mono text-sm text-muted-foreground tabular-nums">0{i + 1}</span>
                <h3 className="font-medium">{step.title}</h3>
                <p className="text-muted-foreground text-pretty">{step.text}</p>
                {step.missedCall && (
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
            <p className="text-muted-foreground">{copy.priceNote}</p>
          </div>
          <div className="flex flex-col items-start gap-3">
            <InstagramButton />
            <EmailLink />
          </div>
        </section>

        <section id="websites" aria-labelledby="websites-title" className="flex scroll-mt-8 flex-col gap-8">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-2">
              <h2 id="websites-title" className="font-heading text-2xl font-medium tracking-tight">
                We also build websites
              </h2>
              <p className="max-w-lg text-muted-foreground text-pretty">
                A website of up to 3 pages with your prices, your hours and a big call button. Live in 3 days, first month free.
              </p>
            </div>
            <a
              href={OFFER_URL}
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 border-foreground/25 px-5 text-base")}
            >
              See websites and prices
            </a>
          </div>
          <figure className="flex flex-col gap-3">
            <Image
              src="/work/demo-website.jpg"
              width={2368}
              height={1240}
              sizes="(min-width: 1024px) 976px, 100vw"
              alt="Example salon website on a computer and on a phone, with Call and Book online buttons"
              className="h-auto w-full rounded-2xl"
            />
            <figcaption className="text-sm text-muted-foreground">Example with a made-up salon</figcaption>
          </figure>
        </section>

        <section aria-labelledby="faq-title" className="flex flex-col gap-6">
          <h2 id="faq-title" className="font-heading text-2xl font-medium tracking-tight">
            Questions
          </h2>
          <div className="flex flex-col border-t">
            {copy.faq.map((item) => (
              <details key={item.q} className="group border-b py-4">
                <summary className="cursor-pointer list-none font-medium marker:hidden">
                  <span className="flex items-center justify-between gap-4">
                    {item.q}
                    <span aria-hidden className="text-muted-foreground transition-transform group-open:rotate-45">
                      +
                    </span>
                  </span>
                </summary>
                <p className="pt-2 text-muted-foreground text-pretty">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="closing-title"
          className="flex flex-col items-center gap-6 rounded-3xl bg-primary px-6 py-16 text-center text-primary-foreground sm:py-20"
        >
          <h2
            id="closing-title"
            className="max-w-xl font-heading text-3xl font-medium tracking-tight text-balance sm:text-4xl"
          >
            Stop losing bookings to missed calls
          </h2>
          <InstagramButton className="bg-background text-foreground hover:bg-background/90" />
          <p className="text-sm opacity-80">First month free · No contract · We set it up for you</p>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
