# Salon AI - Project Overview

<!-- blueprint:source-hash 7eadc7beac62b0abfcd78636b9ce4397337d1b7ec30a332229aeeab5ded486c7 -->

> Missed-call text-back and AI SMS replies for small salons.

## Problem

Small salons miss calls while they work on a customer, and those callers book
elsewhere. Salon AI texts the caller right after a missed call and answers
prices, hours, and booking questions by SMS from the salon's own data, handing
off to the owner when the AI cannot help.

## Users

- **Salon owner** - signed-in; sees conversations, "Needs you" items, and edits
  salon info and services. One owner account per salon.
- **Salon client** - anonymous; uses SMS and phone only, never signs in.
- **Operator (Sabuhi)** - sets up salons and Twilio numbers, reads support
  tickets in the `/admin` area (feature 7).

## Usage model

- Internet-facing. Twilio webhooks are public and must pass Twilio signature
  checks; cron requires `CRON_SECRET`.
- A handful of local salons at first, one owner per salon.
- Client phone numbers and message text are personal data.
- SMS opt-out/opt-in keywords (STOP, HELP, ...) are handled by Twilio; the app
  must not reply to them.

## Features

1. [x] **Missed-call text-back and AI SMS replies** (headline) - voice webhook
   texts missed callers; SMS webhook replies with Claude from salon data and
   alerts the owner on hand-off.
2. [x] **Owner dashboard with Supabase auth** - login, salon info, hours, notes,
   services CRUD, message log.
3. [x] **Nightly owner summary** - Vercel Cron sends each owner a daily SMS.
4. [x] **Conversations and public pages** - conversation view, mark-as-done,
   privacy, terms, support tickets.
5. [x] **shadcn/ui restyle** - dashboard, login, and public pages.
6. [x] **Forgot and reset password** - Supabase email reset flow.
7. [x] **Admin for many salons** - operator area to add and manage salons and see
   support tickets. Add salon invites the owner by email and saves a Twilio number
   bought and set up by hand (no automatic purchase).
8. [x] **Navigation panel** - shared navigation between app pages.
9. [x] **Public landing page** - `/` for salon owners from Instagram: what Salon AI
   does, demo video, price, and a "Message us on Instagram" button
   (@northfieldlabs.ai). No personal data, no town name; Log in link for owners.
10. [x] **Pause AI switch** - owner turns AI text replies off and on from the
   dashboard. While paused: the missed-call text still goes out; client texts are
   saved but get no AI reply; the owner gets an SMS alert for each client text.
11. [x] **Edit the missed-call text** - owner writes their own missed-call text
   (max 300 chars) on the dashboard with a live preview; the app always adds
   "Reply STOP to opt out."; empty means the default text.
12. [x] **Calls saved stats** - dashboard card for the current month (Boston
   time): missed calls texted back and clients who replied, each with
   the change vs last month. Read-only, from `messages`; no new data.
13. [x] **Review request text** - owner sets a review link in Salon info and taps
   "Ask for a review" in a client's conversation; one fixed text with the link
   and the STOP line. Owner-triggered only; max one ask per client per 90 days;
   not to clients whose last keyword was STOP.
14. [x] **Win-back text** - dashboard list of clients whose last message is 6+
   weeks old (within 12 months); owner taps "Send come-back text" per client
   (booking link + STOP line). Max once per client per 90 days; skips opted-out
   clients; replies go to the normal AI flow.
15. [x] **Owner replies from the inbox** - owner types a reply under a client's
   conversation (1-480 chars, not to opted-out clients); the AI then stays quiet
   for that client (texts saved as "Needs you" + owner alert) until the owner taps
   "Hand back to AI". Missed-call texts are unchanged.
16. [x] **Smart review request** - the review button becomes "Ask how it went"
   (owner taps; same 90-day, opt-out and review-link rules). The client's first
   reply within 3 days is sorted by Claude: happy → review link text, unhappy →
   sorry text + "Needs you" + owner alert, unclear → normal AI reply.

## Data model

Supabase Postgres, SQL migrations in `supabase/migrations/` (run by hand). These
shapes are live; later features must extend them with new migrations, not edit
applied ones.

### salons

- `id` (uuid, pk)
- `owner_id` (uuid, unique, fk `auth.users`, cascade) - one salon per owner
- `name` (text, 1-100)
- `address`, `booking_url` (text, default `''`)
- `twilio_number` (text, unique, nullable) - routes inbound calls/texts
- `owner_phone` (text, nullable, E.164) - hand-off alerts and nightly summary
- `hours`, `notes` (text[])
- `ai_paused` (bool, default `false`) - feature 10; owner on/off switch for AI
  replies (new migration)
- `missed_call_text` (text, default `''`, max 300) - feature 11; owner's own
  missed-call text, empty = default (migration 0005)
- `review_url` (text, default `''`, max 300, https URL or empty) - feature 13
  (migration 0006); owners may update it
- `created_at` (timestamptz)
- RLS: owner selects/updates own row; owners may update only `name, address,
  booking_url, owner_phone, hours, notes` (feature 10 adds `ai_paused`, feature 11 adds `missed_call_text`)

### services

- `id` (uuid, pk), `salon_id` (fk `salons`, cascade)
- `name` (text, 1-100), `price` (text, 1-40), `minutes` (int, 5-600)
- `created_at`
- RLS: owner has full access to own salon's services

### messages

- `id` (uuid, pk), `salon_id` (fk `salons`, cascade)
- `direction` (`in` | `out` | `owner`)
- `client_phone` (text), `body` (text)
- `needs_owner` (bool), `owner_note` (text, nullable)
- `resolved_at` (timestamptz, nullable) - set by mark-as-done
- `missed_call` (bool, default `false`) - feature 11; set by the voice webhook,
  the nightly summary counts missed calls by it (old rows backfilled)
- `kind` (`chat` | `review_ask` | `win_back` | `owner_reply` | `visit_check`, default
  `chat`) - features 13-16 (migrations 0006-0008); set only by the server
- `created_at`; index `(salon_id, created_at desc)`
- RLS: owner reads own; may update only `resolved_at`. Inserts are server-only.

### ai_off_clients

- Feature 15 (migration 0007). `salon_id` (fk `salons`, cascade), `client_phone`
  (E.164), `created_at`; pk `(salon_id, client_phone)`. A row = the owner is
  handling this client, so the AI does not answer them.
- RLS: owner selects/inserts/deletes own salon's rows; the SMS webhook reads it
  with the secret key.

### support_tickets

- `id` (uuid, pk), `name` (1-100), `contact` (3-200)
- `topic` (`help` | `stop` | `data` | `owner` | `other`), `message` (1-2000)
- `status` (`open` | `closed`, default `open`), `created_at`
- RLS on with no policies: server (secret key) only

Operator access has no table or column: a confirmed email listed in the
`ADMIN_EMAILS` env var is the operator.

## Tech stack

- **Next.js 16 (App Router), React 19, TypeScript strict** - app, Server Actions,
  Route Handlers
- **Supabase** - Postgres, Auth, RLS (`@supabase/ssr`, `@supabase/supabase-js`)
- **Twilio** - voice and SMS webhooks, outbound SMS
- **Claude API** (`@anthropic-ai/sdk`) - SMS replies with Zod structured output;
  model from `CLAUDE_MODEL`
- **Tailwind v4, shadcn/ui (Base UI), lucide-react, sonner, next-themes** - UI
- **Zod** - env, form input, and row validation
- **Vercel + Vercel Cron** - hosting and nightly summary

## Monetization

First month free, then $49/month per salon, no contract. No billing in the app
yet.

## UI/UX

Plain, simple shadcn/ui dashboard for busy, non-technical owners; light and dark
themes.

- `/` - public landing page (feature 9)
- `/login`, `/forgot-password`, `/reset-password`, `/auth/confirm` - auth
- `/dashboard` - Inbox: stats, conversations, win back
- `/dashboard/try`, `/dashboard/settings` - try the AI; salon info, services, missed-call text
- `/admin` - operator area (salons, support tickets)
- `/privacy`, `/terms`, `/support` - public pages (carrier approval)
- `/api/twilio/voice`, `/api/twilio/sms` - Twilio webhooks
- `/api/cron/summary` - nightly summary

Navigation (2026-11-22): one shared app frame on `/dashboard` and `/admin`: side menu on
desktop (Inbox, Try it, Settings, Admin for operators only, Sign out), top bar + bottom tab bar on
phones. Pages: `/dashboard` Inbox (AI switch, stats, conversations, win back), `/dashboard/try`
(try your assistant), `/dashboard/settings` (salon info, services, missed-call text).

Public pages never show personal data: operator "Northfield Labs" (USA),
contact northfieldlabs.ai@gmail.com.

## Deployment

- **Host:** Vercel (`salon-ai-beta-rust.vercel.app`)
- **Build / start:** `npm run build` / `npm run start`
- **Cron:** `/api/cron/summary` at `0 1 * * *` UTC (`vercel.json`)
- **Env:** `ANTHROPIC_API_KEY`, `CLAUDE_MODEL`, `TWILIO_ACCOUNT_SID`,
  `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`, `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`,
  `PUBLIC_BASE_URL`, `CRON_SECRET`, `ADMIN_EMAILS`
- **Database:** Supabase project `salon-ai` (us-west-2); migrations by hand in
  SQL Editor
- **SMS:** carrier (A2P) approval takes about 2-3 weeks per number

## Open questions

> Resolve in `project-plan.md`, then re-run `/overview`.

- None right now.
