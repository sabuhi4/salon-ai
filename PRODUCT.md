# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Salon owner** (primary): owner of a small hair salon (1–5 chairs), busy with clients all day, not technical. Signs in to the dashboard to see who texted, what the AI answered, what needs them, and to edit salon info, services and the missed-call text. Uses phone and computer about equally (confirmed 2026-11-22): between clients on the phone, at the front desk or at home on a computer.
- **Salon client**: anonymous; only gets and sends SMS. Never sees the app.
- **Operator** (Northfield Labs): sets up salons and Twilio numbers in `/admin`.

## Product Purpose

Small salons miss calls while working on a client, and those callers book elsewhere. Salon AI texts the caller right after a missed call and answers prices, hours and booking questions by SMS from the salon's own data, handing off to the owner when the AI cannot help. Success for the owner: no lost caller, few things that need them, and trust that the AI says the right thing.

## Positioning

Missed-call text-back plus AI SMS replies that use only the salon's own facts, with a clear hand-off to the owner. Built for one-location salons (and later other small trades such as dog groomers), set up by hand for each shop.

## Operating Context

- Owner checks the dashboard in short bursts: "does anything need me?", read a conversation, mark it done, send a review ask or a win-back text.
- Less often: edit services and prices, opening hours, notes for the AI, the missed-call text; pause the AI.
- "Try your assistant": owner texts as a client and sees the exact reply (nothing saved or sent).
- Nightly SMS summary goes to the owner's phone.

## Capabilities and Constraints

- Next.js 16 App Router, React 19, Tailwind v4, shadcn/ui (Base UI), lucide-react, sonner, next-themes; light and dark themes.
- Dashboard data: stats (needs you, missed calls texted back, clients who replied, this month vs last), conversations with mark-as-done and review ask, win-back list, settings forms, try-assistant chat.
- Owner nav split into separate pages (confirmed 2026-11-22): Inbox (stats, conversations, win back), Try it, Settings (missed-call text, services, salon info). `/admin` is the operator area.
- No billing in the app. Price: first month free, then $49/month.

## Brand Commitments

- Product name "Salon AI"; company "Northfield Labs"; contact northfieldlabs.ai@gmail.com.
- A1-level English: short lines, one idea per sentence.
- The app gets a new look (confirmed 2026-11-22); the landing page may differ from the app.
- Standing preference (2026-11-22): the owner app follows the category standard (clean business app: side menu, white work area, one accent), at the craft level of GlossGenius.
- Demo data only in screenshots and tests ("Demo Salon", (617) 555-01xx, `.example` links).

## Evidence on Hand

- No real customer salons, reviews or numbers yet. Never invent testimonials, client counts or results.
- Demo salon data in Supabase (seed `supabase/seed-demo-salon.sql`).

## Product Principles

1. "Does anything need me?" is answered in one glance.
2. The owner can always see and trust what the AI said.
3. Never claim what the app does not do.
4. Plain words for a busy, non-technical owner.

## Accessibility & Inclusion

Buttons at least 44 px tall on phones, body text at least 16 px on phones, visible keyboard focus, text not only by color (see `docs/ux-standards.md`).
