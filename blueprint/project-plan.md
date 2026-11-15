# Project Plan

> Seeded by `/adopt` from the existing code, the sales notes, and a short
> interview. Items marked `> TODO (confirm)` are inferences to check.

## 1. Problem - What problem are we solving?

Small salons miss phone calls while they are with a customer, and those clients
call another salon instead. Salon AI texts the caller right away after a missed
call and answers common questions (prices, hours, booking link) by SMS, so the
salon keeps the booking. When the AI cannot help, it hands the conversation to
the owner.

## 2. Users - Who is this for?

- **Salon owners** in the US, who mostly take bookings by
  phone. They sign in to a dashboard to see conversations and edit their info.
- **Salon clients** who call or text the salon number. They never sign in; they
  only use SMS.
- **The operator (Sabuhi)**, who sets up each salon, its Twilio number, and
  handles support tickets.

## 3. Features - What does the MVP need?

Already shipped:

- Missed-call text-back: unanswered calls forward to a Twilio number, which
  texts the caller
- AI SMS replies from the salon's own services, prices, hours, and notes
  (Claude, structured output), with hand-off to the owner when needed
- Owner SMS alert when a client needs a human
- Owner dashboard: salon info, hours, notes, services (add, edit, delete)
- Conversation view with "Needs you" badge and mark-as-done
- Nightly owner summary SMS via Vercel Cron
- Supabase email/password auth with forgot and reset password
- Public privacy, terms, and support ticket pages (needed for carrier approval)
- Admin area for the operator to manage many salons. "Add salon" sends the owner
  an invite email (this creates their login) and saves a Twilio number the
  operator bought and set up by hand in Twilio (decided 2026-11-11: no automatic
  number purchase or webhook setup)
- Navigation panel for the app

Next:

- Pause AI switch (decided 2026-11-12): the owner turns AI text replies off and
  on from the dashboard. While paused, the missed-call text still goes out;
  client texts are saved but get no AI reply, and the owner gets an SMS alert
  for each one so no message is missed.

Next (decided 2026-11-15, Sabuhi: "do #1 and #2"; ideas from Kompot and the
Anthropic small-business plugin):

- Review request text: the owner adds a review link (e.g. Google) in Salon info
  and taps "Ask for a review" in a client's conversation. The client gets one
  fixed text with the link and the STOP line. Owner-triggered only (the app has
  no visit data). At most one ask per client per 90 days; never to a client
  whose last keyword was STOP.
- Win-back text: the dashboard lists clients whose last message is 6+ weeks old
  (within the last 12 months). The owner taps "Send come-back text" per client;
  the text invites them back with the booking link and the STOP line. Owner-
  triggered, one client at a time, at most once per 90 days, never to opted-out
  clients. Replies go to the normal AI flow.

## 4. Data - What are we storing?

Supabase Postgres, migrations in `supabase/migrations/`:

- `salons` - one per owner (`owner_id` unique): name, address, booking URL,
  Twilio number, owner phone, hours, notes, `ai_paused` (owner on/off switch for
  AI replies), `review_url` (feature 13)
- `services` - per salon: name, price (text), minutes
- `messages` - per salon: direction (`in`, `out`, `owner`), client phone, body,
  `needs_owner`, `owner_note`, `resolved_at`, `kind` (`chat`, `review_ask`,
  `win_back`; features 13-14)
- `support_tickets` - public support form: name, contact, topic, message, status

Row Level Security limits owners to their own salon. Webhooks, cron, and support
tickets use the server-only secret key.

## 5. Tech - What stack are we using?

- Next.js 16 (App Router, Server Components, Server Actions), React 19,
  TypeScript strict
- Supabase (Postgres, Auth, RLS) via `@supabase/ssr` and `@supabase/supabase-js`
- Twilio for voice webhooks and SMS
- Claude API (`@anthropic-ai/sdk`) with Zod structured output; model set by
  `CLAUDE_MODEL`
- Tailwind CSS v4, shadcn/ui (Base UI), lucide-react icons, sonner toasts
- Zod for env, input, and row validation
- Vercel hosting with Vercel Cron

The stack is intentional; nothing is marked legacy.

## 6. Monetize - How will this make money?

First month free, then $49/month per salon, no contract. Early clients are asked
for a Google review or a short quote in return. No billing is built yet.

## 7. UI/UX - How should this look and feel?

Simple, plain dashboard for busy, non-technical owners: shadcn/ui cards, short
labels, light and dark themes.

Navigation is a shared **top bar** (decided 2026-11-11, not a sidebar) on `/dashboard`
and `/admin`: links jump to dashboard sections (Overview, Conversations, Services,
Salon info), operators also see an Admin link, plus Sign out. No separate pages.

Public landing page at `/` (decided 2026-11-11) for salon owners who find us on
Instagram: what Salon AI does, the demo video, the price, and a "Message us on
Instagram" button (@northfieldlabs.ai). It shows no personal data and no town
name; signed-in owners use the Log in link. Public pages never show personal
data: operator "Northfield Labs" (USA), contact northfieldlabs.ai@gmail.com
(decided 2026-11-11).

## 8. Deployment - Where and how will this ship?

- Host: Vercel (`salon-ai-beta-rust.vercel.app`)
- Build: `npm run build`; start: `npm run start`
- Cron: `/api/cron/summary` at `0 1 * * *` (UTC) in `vercel.json`
- Webhooks: Twilio posts to `/api/twilio/voice` and `/api/twilio/sms`
- Env vars: `ANTHROPIC_API_KEY`, `CLAUDE_MODEL`, `TWILIO_ACCOUNT_SID`,
  `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`, `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`,
  `PUBLIC_BASE_URL`, `CRON_SECRET`, `ADMIN_EMAILS`
- Database: Supabase project `salon-ai` (us-west-2); migrations are run by hand
  in the SQL Editor
- Carrier (A2P) approval for the SMS number takes about 2-3 weeks

## 9. Usage model and constraints (optional)

- Internet-facing: Twilio webhooks are public and verified by Twilio signature;
  cron is protected by `CRON_SECRET`
- A handful of local salons at first, one owner account per salon
- Client phone numbers and message text are personal data; SMS opt-out keywords
  (STOP, HELP, etc.) are left to Twilio

- The operator signs in with the normal Supabase login. Admin access needs a
  confirmed email that is in the `ADMIN_EMAILS` env allow-list; there is no
  role column in the database.
