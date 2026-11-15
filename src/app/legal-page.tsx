import type { ReactNode } from "react";
import { Brand } from "@/components/brand";
import { LandingFooter } from "@/components/landing-footer";
import { LEGAL } from "@/lib/legal";

export function LegalPage({ title, children, showUpdated = true }: { title: string; children: ReactNode; showUpdated?: boolean }) {
  return (
    <div className="warm flex flex-1 flex-col bg-background">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-14 w-full max-w-2xl items-center px-4">
          <Brand href="/" />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10 sm:py-16">
        <article className="flex flex-col gap-4 rounded-xl bg-card p-6 text-sm leading-6 ring-1 ring-foreground/10 sm:p-8 [&_a]:underline [&_h2]:mt-4 [&_h2]:font-heading [&_h2]:text-base [&_h2]:font-semibold [&_ul]:list-disc [&_ul]:pl-5">
          <div>
            <h1 className="font-heading text-2xl font-semibold tracking-tight">{title}</h1>
            {showUpdated && <p className="text-muted-foreground">Last updated: {LEGAL.updated}</p>}
          </div>
          {children}
        </article>
      </main>
      <LandingFooter />
    </div>
  );
}
