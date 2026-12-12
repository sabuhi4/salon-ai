import Link from "next/link";
import { Brand } from "@/components/brand";
import { OFFER_URL } from "@/lib/site";

// Industry pages, linked from every page so owners can find their own.
const INDUSTRIES = [
  { href: "/", label: "Hair salons" },
  { href: "/groomers", label: "Dog groomers" },
] as const;

const COMPANY_LINKS = [
  { href: "/support", label: "Support" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/login", label: "Owner log in" },
] as const;

const EMAIL = "northfieldlabs.ai@gmail.com";

const SOCIAL_LINKS = [
  { href: "https://www.instagram.com/northfieldlabs.ai/", label: "Instagram" },
  { href: "https://www.facebook.com/northfieldlabs", label: "Facebook" },
] as const;

const FOOTER_LINK = "text-background/70 transition-colors hover:text-background";

export const LandingFooter = () => (
  <footer className="bg-foreground text-background">
    <div className="mx-auto grid w-full max-w-5xl gap-10 px-6 py-14 sm:grid-cols-[2fr_1fr_1fr]">
      <div className="flex flex-col gap-3">
        <Brand href="/" />
        <p className="max-w-xs text-sm text-background/70">Missed-call text-back and websites for small local businesses.</p>
        <a href={`mailto:${EMAIL}`} className={`text-sm ${FOOTER_LINK}`}>
          {EMAIL}
        </a>
        <div className="flex gap-4 text-sm">
          {SOCIAL_LINKS.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={`py-1 ${FOOTER_LINK}`}>
              {l.label}
            </a>
          ))}
        </div>
      </div>
      <nav aria-label="Built for" className="flex flex-col gap-2 text-sm">
        <span className="font-medium">Built for</span>
        {INDUSTRIES.map((i) => (
          <Link key={i.href} href={i.href} className={`py-1 ${FOOTER_LINK}`}>
            {i.label}
          </Link>
        ))}
        <a href={OFFER_URL} className={`py-1 ${FOOTER_LINK}`}>
          Websites
        </a>
      </nav>
      <nav aria-label="Company" className="flex flex-col gap-2 text-sm">
        <span className="font-medium">Company</span>
        {COMPANY_LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={`py-1 ${FOOTER_LINK}`}>
            {l.label}
          </Link>
        ))}
      </nav>
    </div>
    <div className="mx-auto w-full max-w-5xl border-t border-background/15 px-6 py-6 text-xs text-background/60">
      © 2026 Northfield Labs
    </div>
  </footer>
);

