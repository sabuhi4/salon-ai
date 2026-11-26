# Feature: Owner replies from the inbox

**From build-plan:** feature 15
**Build attempt:** 1
**Branch:** feature/owner-replies-from-the-inbox

## Goal

The owner can text a client back from a conversation in the dashboard Inbox. After the owner
replies, the AI stays quiet for that one client (their texts are saved as "Needs you" and the owner
gets the usual alert) until the owner taps "Hand back to AI". Idea from Kompot's chat ("Connect" /
"Hand back to bot").

## In scope

- Reply box under each client conversation (not the "Daily summaries" thread).
- Server action `sendOwnerReply`: signed-in owner only, client must already be in this salon's
  messages, body 1–480 characters after trim, blocked when the client's last keyword was STOP,
  sends one SMS, logs it as `direction 'out'`, `kind 'owner_reply'`, then marks the client as
  "owner handling".
- Table `ai_off_clients (salon_id, client_phone)`: a row means the AI does not answer that client.
- SMS webhook: when a row exists for the sender, behave like the salon-wide pause for that client
  (save with `needs_owner`, alert the owner, no AI reply).
- "Hand back to AI" button in the conversation while the client is in owner handling; deletes the row.
- Bubble label "You" for `owner_reply` rows; a small "You are handling this chat" note.

## Out of scope

- Missed-call texts: still sent to everyone as today.
- Media (MMS), templates, scheduled sends, typing indicators, live updates.
- Smart review flow (feature 16) and other later items.

## Build loop

`workflow.stepReview: feature` — build all steps, then one review. No checkpoint commits.

## Build steps

1. [x] Migration `0007_owner_reply.sql`: extend `messages.kind` check with `owner_reply`; create
   `ai_off_clients` (pk salon_id + client_phone, created_at), RLS: owner select/insert/delete own
   salon rows. Done when: the SQL runs in Supabase without error.
2. [x] Server: `MessageKind` gains `owner_reply`; `sendOwnerReply` and `handBackToAi` actions;
   webhook check. Done when: `npm run build` and `npm run lint` pass.
3. [x] UI: reply box + hand-back button + labels in `conversations.tsx` / `forms.tsx`; inbox page
   loads the ai-off phones. Done when: build, lint pass and the UX gate screenshots look right.

## Files / areas

`supabase/migrations/0007_owner_reply.sql`, `src/lib/outreach.ts`, `src/lib/db.ts`,
`src/app/api/twilio/sms/route.ts`, `src/app/dashboard/actions.ts`, `forms.tsx`,
`conversations.tsx`, `page.tsx`, `blueprint/context/project-overview.md`.

## Data / contracts

- `messages.kind` in (`chat`, `review_ask`, `win_back`, `owner_reply`); inserts stay server-only.
- `ai_off_clients`: `salon_id uuid` fk salons cascade, `client_phone text` (E.164),
  `created_at timestamptz default now()`, primary key (salon_id, client_phone). Insert is idempotent
  (upsert / ignore duplicate).
- Webhook reads it with the admin client; a read error is treated as "not handling" (AI answers),
  logged.
- Owner reply text is sent as typed (no STOP line; it is a conversational reply). Rendered as text
  (React escapes), `whitespace-pre-line`.

## Testing

No test command is configured. Gate: `npm run lint`, `npm run build`. Live SMS test needs the
migration run in Supabase and a deploy (Sabuhi's OK).

## Notes for the AI

Reuse `requireOwnerSalon`, `loadClientRows`, `isOptedOut`, `sendError`, `Status`, the
`useActionState` pattern. Keep the textarea label, `maxLength`, and clear it after a successful send.

## Check results (2026-11-26, localhost, Demo Salon owner)

- Migration 0007 applied in Supabase SQL Editor: "Success. No rows returned"; bad phone value rejected by the check.
- Reply box shows under a conversation (phone width); counter and hint work; Send disabled when empty.
- Send to the fake demo number +16175550123: Twilio refused it, the page showed "Could not send the text." and kept the text.
- With an `ai_off_clients` row: "You are handling this chat" banner shows; "Hand back to AI" deleted the row (0 rows left).
- Not proven: a successful send to a real phone, and the SMS webhook staying quiet (it would text the owner's real phone).
