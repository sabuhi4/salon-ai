# Feature: Edit the missed-call text

**From build-plan:** feature 11
**Build attempt:** 1
**Branch:** feature/edit-the-missed-call-text
**Status:** verified

## Goal

The salon owner can write their own missed-call text on the dashboard. The app
always ends it with "Reply STOP to opt out." (SMS carrier rule), and an empty
text means the default text that is sent today. The nightly summary still counts
missed calls correctly when the text is custom.

## In scope

- New `salons.missed_call_text` column (text, default `''`, max 300 characters)
  that the owner may update. Empty = use the default text.
- New `messages.missed_call` boolean (default `false`) so the summary counts
  missed calls without matching the text; backfill old rows that start with the
  current default prefix.
- `missedCallText(salon)`: custom text (trimmed) + `" Reply STOP to opt out."`;
  if the owner already ended with a STOP line (any case, with or without the
  final period), it is not added twice. Empty → today's default text, unchanged.
- Voice webhook logs the missed-call row with `missed_call: true`.
- Nightly summary counts `missed_call` rows instead of the text prefix.
- Dashboard: new "Missed-call text" card with a textarea (placeholder = default
  text), a character counter (`n / 300`), a live preview of the exact SMS the
  client gets (including the STOP line), Save, and "Use default text" (saves empty).

## Out of scope

- Placeholders like `{name}` or `{link}` (the owner types them in).
- Admin page editing of the text.
- Per-time-of-day or per-weekday texts.
- Editing AI reply wording, the voice message the caller hears, or STOP/HELP handling.
- SMS segment / cost warnings beyond the 300-character limit.

## Build loop

`workflow.stepReview` is `feature`: build all steps, then present one review
packet. `checkpointCommits` is `disabled`: no commits during the build;
`/complete` creates the single feature commit.

## Build steps

1. [x] **Migration.** Add `supabase/migrations/0005_missed_call_text.sql` (header:
   run once in SQL Editor after 0004, before deploying the code):
   `alter table public.salons add column missed_call_text text not null default ''
   check (char_length(missed_call_text) <= 300);`
   `grant update (missed_call_text) on public.salons to authenticated;`
   `alter table public.messages add column missed_call boolean not null default false;`
   `update public.messages set missed_call = true where direction = 'out' and body like 'Hi! Sorry we missed your call%';`
   **Done when:** the file exists with the two columns, check, grant and backfill.

2. [x] **Salon model and text builder.** In `src/lib/salon.ts`: add
   `missed_call_text` to `SalonRowSchema` and `SALON_SELECT`, `missedCallText:
   string` to `Salon` / `toSalon` (rename the existing builder to
   `buildMissedCallText` to avoid the name clash, update the voice route import),
   add `STOP_LINE = "Reply STOP to opt out."` and `MISSED_CALL_MAX = 300`. The
   builder returns the default text when the custom text is blank, otherwise
   `custom.trim()` + `" " + STOP_LINE` unless it already ends with a STOP line
   (case-insensitive regex `/reply stop to opt out\.?$/i`). Remove
   `MISSED_CALL_PREFIX` once step 4 no longer uses it (keep the default text
   wording identical).
   **Done when:** `npm run build` passes; default output is byte-identical to today.

3. [x] **Voice webhook flags the row.** `NewMessage` in `src/lib/db.ts` gets
   optional `missedCall?: boolean`, written as `missed_call` (default `false`).
   `src/app/api/twilio/voice/route.ts` passes `missedCall: true`.
   **Done when:** `npm run build` passes; code review shows only the voice route sets it.

4. [x] **Summary counts the flag.** `src/lib/summary.ts` selects `missed_call`
   in the nested `messages(...)`, its zod row schema adds `missed_call:
   z.boolean()`, missed calls = `direction === "out" && missed_call`, AI replies =
   `direction === "out" && !missed_call`.
   **Done when:** `npm run build` passes; counts for old data match because of the backfill.

5. [x] **Server action.** `setMissedCallText` in `src/app/dashboard/actions.ts`:
   zod `z.string().trim().max(300, "Use at most 300 characters.")`, reads field
   `missedCallText`; uses `requireOwnerSalon` + `run`, updates only
   `missed_call_text` for that salon; message "Saved." on success,
   "Could not save the missed-call text." on error.
   **Done when:** `npm run build` passes; over-300 input returns the error without a DB call.

6. [x] **Dashboard card.** `MissedCallForm` in `src/app/dashboard/forms.tsx`
   (client): labelled `Textarea` via `Field` (id `missed-call-text`, hint "We add
   'Reply STOP to opt out.' at the end."), `maxLength={300}`, counter, preview
   rendered as plain text (React escaping, no HTML) using the same builder
   from `src/lib/salon.ts`, Save button with pending state, "Use default text"
   button that submits an empty value, and `Status` (role="status") for result
   messages. New card `id="missed-call"` in `src/app/dashboard/page.tsx` between
   Overview and Conversations, title "Missed-call text", description "What a
   client gets when you miss their call." Add the section to the navigation if
   the nav lists dashboard sections (check `src/components/app-header.tsx` /
   nav file).
   **Done when:** `npm run build` and `npm run lint` pass; in the running app the
   preview updates while typing, Save persists after reload, and "Use default
   text" brings back the default preview.

## Files / areas

- `supabase/migrations/0005_missed_call_text.sql` (new)
- `src/lib/salon.ts`, `src/lib/db.ts`, `src/lib/summary.ts`
- `src/app/api/twilio/voice/route.ts`
- `src/app/dashboard/actions.ts`, `forms.tsx`, `page.tsx`
- Navigation component, only if it lists dashboard sections

## Data / contracts

- `salons.missed_call_text`: `text not null default ''`, ≤ 300 chars (DB check +
  zod). Owner-updatable via column grant; existing RLS limits to own salon.
- `messages.missed_call`: `boolean not null default false`; set only by the voice
  webhook (service key). Owners cannot update it (no grant).
- Sent SMS = custom text + " Reply STOP to opt out." (max ~323 chars, up to 3 SMS
  segments), or the unchanged default text.
- The migration must run in Supabase before the new code is deployed (the code
  selects the new columns).

## Testing

No test command is configured. Checks: `npm run build`, `npm run lint`, and a
manual run in the dev app (dashboard edit, preview, save, reset). The voice
webhook and summary are checked by code review and build only; a live call is
not part of this feature (outbound SMS is still blocked by the Twilio trial).

## Notes for the AI

- Next.js 16 in this repo: read `node_modules/next/dist/docs/` for any API you
  are unsure of; follow the patterns already in `actions.ts` / `forms.tsx`.
- Do not change the default text wording; existing summaries and the backfill rely on it.
- Never render the owner's text as HTML.

## Result

### Checks run

- `npm run lint` and `npm run build`: pass.
- Text builder, 5 cases with node (default with and without booking link is
  byte-identical to the old text; custom text gets the STOP line; a custom text
  that already ends with a STOP line does not get it twice; blank = default): pass.
- Migration 0005 applied in Supabase SQL Editor on 2026-11-13: 1 old missed-call
  row backfilled; 1 salon on the default text.
- Running app (localhost, owner signed in): counter and preview update while
  typing; Save shows "Saved." and the text stays after reload; "Use default
  text" empties the box and the preview shows the default text after reload.
- Nav bar: label shortened to "Missed calls" and the brand no longer wraps
  ("Salon AI" broke onto two lines with the longer label).

### Findings

- Fixed during build: "Use default text" first cleared the box with React state,
  but the form data was read before the re-render, so it saved the old text.
  The button now sends `reset=true` and the action saves an empty text.

### Remaining risk

- No test runner; the voice webhook `missed_call: true` path and the summary
  count were checked by build and code review only (no live call; outbound SMS
  is still blocked by the Twilio trial).
- Dashboard "AI replies (7 days)" still counts every `out` row, including
  missed-call texts (unchanged, out of scope).
