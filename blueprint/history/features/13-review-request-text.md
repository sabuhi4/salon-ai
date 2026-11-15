# Feature: Review request text

**From build-plan:** feature 13
**Build attempt:** 1
**Branch:** feature/review-request-text
**Status:** verified

## Goal

The owner adds a review link (for example their Google review link) in Salon info,
then taps "Ask for a review" in a client's conversation. The client gets one text
with the link. Approved by Sabuhi in chat 2026-11-15 ("yes, do #1 and #2").

## In scope

- `salons.review_url` (text, default `''`, max 300, empty or `https://` URL),
  edited in the Salon info form ("Review link").
- `messages.kind` (`chat` | `review_ask` | `win_back`, default `chat`), set only by
  the server. Feature 14 reuses it.
- "Ask for a review" button in each client conversation (not the daily-summary
  thread).
- Fixed text: `Thanks for visiting {salon name}! If you have a minute, a quick
  review helps us a lot: {review_url} Reply STOP to opt out.`
- Server rules (checked again on the server, never trusted from the UI):
  owner signed in and owns the salon; phone is E.164 and has at least one message
  with this salon; review link set; client not opted out (their last STOP-type /
  START-type keyword text was STOP-type); no `review_ask` to this client in the
  last 90 days.
- The sent text is logged as `direction = out`, `kind = review_ask` and shows in
  the conversation as "Review ask".

## Out of scope

- Automatic sends after a visit (the app has no visit data).
- Editing the review text; review tracking; win-back (feature 14).

## Build loop

`workflow.stepReview = feature`: build all steps, then one review. No checkpoint
commits. `/complete` makes the commit after Sabuhi's OK.

## Build steps

- [ ] 1. Migration `supabase/migrations/0006_review_and_kind.sql` adds
  `salons.review_url` (+ owner update grant) and `messages.kind` with a check.
  Done when: the SQL is written; it is applied only after Sabuhi's OK.
- [ ] 2. `src/lib/outreach.ts` (pure): `reviewAskText`, `isOptedOut`,
  `lastSentAt`, `reviewAskStatus` (ready / no-link / opted-out / asked-recently).
  `src/lib/salon.ts` + `src/lib/db.ts` carry `reviewUrl` and `kind`.
  Done when: `npx tsc --noEmit` passes.
- [ ] 3. Server action `askForReview` in `src/app/dashboard/actions.ts` and the
  "Review link" field in `SalonForm`. Twilio error 21610 shows "This client
  opted out." Done when: lint + tsc pass.
- [ ] 4. Button + status in `conversations.tsx` (client component in
  `forms.tsx`); "Review ask" label on those bubbles. Done when: the dashboard
  renders with demo data and the gate (page type 4) is scored.

## Files / areas

`supabase/migrations/0006_review_and_kind.sql`, `src/lib/outreach.ts`,
`src/lib/salon.ts`, `src/lib/db.ts`, `src/app/dashboard/{actions.ts,forms.tsx,conversations.tsx,page.tsx}`,
`supabase/seed-demo-salon.sql` (demo review link only if needed).

## Data / contracts

- `askForReview(prev, formData{clientPhone})` → `ActionState`
  (`{ ok, message }`), messages: "Review ask sent.", "Add your review link in
  Salon info first.", "This client opted out.", "You asked this client on
  {date}. Try again after 90 days.", "Could not send the text."
- Opt-out keywords: STOP, STOPALL, UNSUBSCRIBE, CANCEL, END, QUIT, OPTOUT,
  REVOKE; opt-in: START, UNSTOP, YES (same lists as the SMS webhook).

## Testing

No test command exists. Checks: `npm run lint`, `npx tsc --noEmit`, `npm run
build`, dashboard rendered on localhost. No real SMS is sent in testing.

## Notes for the AI

- Inserts into `messages` stay server-only (`logMessage`, secret key) after the
  ownership check.
- Use `sendSms` from `src/lib/twilio.ts`; never show raw Twilio errors to owners.

## Open questions

- SMS compliance (for Sabuhi, not blocking the local build): the Twilio account
  shows no A2P 10DLC brand or campaign (checked 2026-11-15), so texts to real US
  phones may be blocked. When registering, the campaign must cover review and
  come-back texts, and these texts are promotional in nature; owners should only
  send them to clients who agreed to get texts.

## Build note (2026-11-15)

Feature 14 (Win-back text) was built in the same checkout right after this one,
because both share migration 0006 (`messages.kind`) and `src/lib/outreach.ts`.
Added: `winBackText`, `isQuiet` (6+ weeks, under 12 months), `winBackList`,
server action `sendWinBack`, `src/app/dashboard/win-back.tsx`, "Win back" nav link.
Both features are archived together by `/complete`.
Checks run: lint, tsc, build pass; 12 logic checks pass (scratch script, no test
command). Not yet run: migration 0006 on Supabase, dashboard screenshots (gate),
any real SMS.

Decision 2026-11-15: Sabuhi approved the migration ("Yes"), then commit and deploy ("Yes"). Migration 0006 applied in the Supabase SQL Editor before deploy. Dashboard gate: Must 4/4, Nice 2/2.
