# Feature: Calls saved stats

**From build-plan:** feature 12
**Build attempt:** 1
**Branch:** feature/calls-saved-stats
**Status:** verified

## Goal

The owner sees, at the top of the dashboard, how many missed calls Salon AI
turned into a text conversation this month, compared with last month. It shows
the value of the app in numbers the owner can trust.

## In scope

- A "Calls saved" card in the dashboard Overview section, under the existing
  three stats, titled with the month name (for example `November 2026`).
- Two figures for the current calendar month, in Boston time (`America/New_York`):
  - **Missed calls texted back** = `messages` rows with `direction = 'out'` and
    `missed_call = true` (one row per missed call with a valid caller ID; the
    voice webhook logs it after trying to send the text).
  - **Clients who replied** = distinct `client_phone` values that have a
    missed-call row this month AND at least one `direction = 'in'` row from the
    same phone later than that missed-call row (same month).
- Under each figure, the change vs last month, in words: `+3 vs last month`,
  `2 fewer vs last month`, `Same as last month`. Last month uses the same rules.
- Empty state: when both months are 0, the card shows the figures as `0` and one
  muted line: `Numbers appear after your first missed call.`
- Error state: if the stats query fails, the card shows
  `Could not load this month's numbers.` and the rest of the dashboard still works.

## Out of scope

- A separate "missed calls" total (calls from hidden numbers are not saved, and
  a failed SMS is still logged, so the app cannot tell "missed" from "texted
  back" today without new data).
- Charts, date pickers, other periods, CSV export.
- Admin / operator stats across salons.
- Changing the nightly SMS summary.
- Booking or revenue numbers (the app does not know about bookings).

## Build loop

`workflow.stepReview` is `feature`: build all steps, then present one review
packet. `checkpointCommits` is `disabled`: no commits during the build;
`/complete` creates the single feature commit.

## Build steps

1. [x] **Month math and counting (pure).** New `src/lib/calls-saved.ts`:
   - `monthBounds(now: Date, timeZone = "America/New_York")` returns
     `{ thisStart, nextStart, lastStart, label }` as UTC ISO strings plus the
     month label (`November 2026`), computed with `Intl.DateTimeFormat`
     (no new dependency). `now` is passed in (test seam; no clock read inside).
   - `countCallsSaved(rows, from, to)` takes rows
     `{ direction, client_phone, missed_call, created_at }` and returns
     `{ textedBack, replied }` using the rules above.
   - `describeChange(current, previous)` returns the change text.
   **Done when:** `npm run build` passes; a short node check (in the review
   packet) shows correct bounds for a date in early November (EST) and late
   October (EDT), and correct counts on a hand-made row list.

2. [x] **Query.** In `src/app/dashboard/page.tsx`, a second, separate query
   (not the 300-row conversations query): `messages` for this salon with
   `created_at >= lastStart`, selecting only
   `direction, client_phone, missed_call, created_at`. RLS already limits the
   owner to their own salon; keep the explicit `salon_id` filter. Validate rows
   with zod; on error pass an `error` flag to the card.
   **Done when:** `npm run build` passes; the page still renders when the query
   returns an error (checked by code review).

3. [x] **Card.** `CallsSavedCard` (server component, same file or
   `src/app/dashboard/calls-saved.tsx`) using the existing `Card`. Two figures
   with `tabular-nums`, labels in sentence case, change line in
   `text-muted-foreground`, empty and error states as above. No new colors,
   no icons needed, works in light and dark theme and at phone width.
   **Done when:** on `npm run dev` with the demo salon, the card shows the month
   name and two figures with change lines; a salon with no messages shows the
   empty line.

## Files / areas

- `src/lib/calls-saved.ts` (new)
- `src/app/dashboard/page.tsx` (query + card placement)
- `src/app/dashboard/calls-saved.tsx` (new, if the card is split out)

## Data / contracts

- No migration. Reads existing columns `messages.direction`,
  `messages.client_phone`, `messages.missed_call`, `messages.created_at`.
- Month boundaries: start of month 00:00 in `America/New_York`, converted to
  UTC for the query; `[thisStart, nextStart)` and `[lastStart, thisStart)`.
- Client phone numbers are never shown on the card, only counts.

## Testing

No test command is configured. Checks: `npm run build`, `npm run lint`, a
one-off `node` check of `src/lib/calls-saved.ts` logic shown in the review
packet (not committed), and a look at the dashboard on `npm run dev`.

## Notes for the AI

- The page is already dynamic (`connection()`), so reading `new Date()` in the
  page and passing it to `monthBounds` is fine.
- Keep the existing three stats as they are.
- Old rows from before feature 11 were backfilled for `missed_call`, so last
  month's numbers are valid.

Decision 2026-11-14: two figures (texted back, replied) confirmed by the user; no new column.
