import Link from "next/link";
import type { ReactNode } from "react";
import { LEGAL } from "@/lib/legal";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-10 text-sm leading-6 [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-semibold [&_ul]:list-disc [&_ul]:pl-5">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-neutral-500">Last updated: {LEGAL.updated}</p>
      {children}
      <p className="mt-6 flex gap-4 text-neutral-500">
        <Link href="/privacy" className="underline">Privacy</Link>
        <Link href="/terms" className="underline">Terms</Link>
        <Link href="/support" className="underline">Support</Link>
        <Link href="/login" className="underline">Owner login</Link>
      </p>
    </main>
  );
}
