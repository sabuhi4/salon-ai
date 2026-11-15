import { MessageCircle } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/components/brand";
import { MissedCallTag as Tag } from "@/components/missed-call-tag";
import { SiteFooter } from "@/components/site-footer";
import { buttonVariants } from "@/components/ui/button";

// One landing layout, one copy object per industry (/ = salons, /groomers = dog groomers).
export type LandingCopy = {
  headline: string;
  lead: string;
  chat: { initials: string; name: string; first: string; question: string; answer: string };
  videoNote?: string;
  steps: readonly { title: string; text: string; missedCall?: boolean }[];
  priceNote: string;
};

// The profile link works in every browser and app; ig.me DM links fail on desktop web.
const INSTAGRAM_DM_URL = "https://www.instagram.com/northfieldlabs.ai/";


// Signature detail: the missed call that starts every conversation.
const MissedCallTag = () => <Tag time="2:14 PM" />;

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
              {copy.headline}
            </h1>
            <p className="max-w-md text-lg text-muted-foreground text-pretty">
              {copy.lead}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <InstagramButton />
              <span className="text-sm text-muted-foreground">First month free</span>
            </div>
          </div>
          <PhonePreview chat={copy.chat} />
        </section>

        <section aria-labelledby="demo-title" className="flex flex-col gap-8">
          <h2 id="demo-title" className="font-heading text-2xl font-medium tracking-tight">
            See it in one minute
          </h2>
          {copy.videoNote && <p className="-mt-4 text-sm text-muted-foreground">{copy.videoNote}</p>}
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
            {copy.steps.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-2 border-t pt-4">
                <span className="font-mono text-sm text-muted-foreground tabular-nums">0{i + 1}</span>
                <h3 className="font-medium">{step.title}</h3>
                <p className="text-sm text-muted-foreground text-pretty">{step.text}</p>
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
          <InstagramButton />
        </section>

        <SiteFooter />
      </main>
    </div>
  );
}
