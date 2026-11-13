# Feature: Pause AI switch

**From build-plan:** feature 10
**Build attempt:** 1
**Branch:** feature/pause-ai-switch
**Status:** verified

## Goal

The salon owner can turn AI text replies off and back on from the dashboard.
While paused, the missed-call text still goes out, client texts are saved but get
no AI reply, and the owner gets an SMS alert for each client text, so no message
is missed.

## In scope

- New `salons.ai_paused` column (default `false`) that the owner may update.
- Dashboard control in the Overview section: shows "AI is on" / "AI is paused"
  and one button to change it.
- SMS webhook: when paused, no Claude call and no reply to the client; the
  client text is saved as "Needs you" and the owner is alerted by SMS.
- Nightly summary counts these paused "Needs you" texts too.

## Out of scope

- Voice webhook changes: the missed-call text is sent as today, paused or not.
- Pausing per conversation, scheduled pause, or auto-resume.
- Replying to clients from the dashboard (a separate idea).
- Admin page control of the switch.
- Any change to STOP/HELP keyword handling.

## Build loop

`workflow.stepReview` is `feature`: build all steps, then present one review
packet. `checkpointCommits` is `disabled`: no commits during the build;
`/complete` creates the single feature commit.

## Build steps

1. [x] **Migration and salon model.** Add `supabase/migrations/0004_ai_paused.sql`
   (`ai_paused boolean not null default false`; `grant update (ai_paused)` to
   `authenticated`; header comment says run once in SQL Editor after 0003). Add
   `ai_paused` to `SalonRowSchema` and `SALON_SELECT`, and `aiPaused: boolean` to
   `Salon` / `toSalon` in `src/lib/salon.ts`.
   **Done when:** `npm run build` passes, and the migration file exists with
   the column, default, and grant.

2. [x] **SMS webhook respects pause.** In `src/app/api/twilio/sms/route.ts`, after
   the signature and salon checks: empty or keyword texts behave exactly as
   today. Otherwise, when `salon.aiPaused` is true, log the `in` row with
   `needsOwner: true` (no `ownerNote`), call `notifyOwner(salon, from,
   "AI is paused. They texted: " + body.slice(0, 120))`, skip `generateReply`,
   and return empty TwiML. When not paused, behavior is unchanged.
   **Done when:** `npm run build` passes and code review shows the paused path
   makes no `generateReply` call and adds no `twiml.message`.

3. [x] **Summary counts paused texts.** In `src/lib/summary.ts`, the "Needs you"
   list uses `needs_owner && !resolved_at` for any direction (drop the
   `direction === "out"` filter), so paused client texts appear with their body.
   **Done when:** `npm run build` passes; for unpaused data the result is the
   same, because only `out` rows had `needs_owner` before this feature.

4. [x] **Dashboard control.** Add a `setAiPaused` Server Action in
   `src/app/dashboard/actions.ts` (validates `paused` is `"true"`/`"false"`,
   uses `requireOwnerSalon`, sets the value explicitly, so it is idempotent).
   Add an `AiSwitch` client form in `src/app/dashboard/forms.tsx`, shown in the
   Overview section of `src/app/dashboard/page.tsx` above the stats:
   - On: green badge "AI is on" + outline button "Pause AI".
   - Paused: amber badge "AI is paused" + button "Turn AI back on", and the
     line "Clients get the missed-call text, but the AI does not answer texts.
     We text you each new message."
   - Paused and no owner phone: also show "Add your mobile in Salon info so we
     can text you." in the warning colour.
   - Pending: button disabled with "Saving…". Failure: error text with
     `role="status"`, like `ResolveButton`.
   The page subtitle changes to "Your AI is paused. Missed calls still get a
   text." while paused.
   **Done when:** `npm run build` and `npm run lint` pass, and in the running
   app (after the migration is applied) the button switches the state and the
   value stays after a page reload.

## Files / areas

- `supabase/migrations/0004_ai_paused.sql` (new)
- `src/lib/salon.ts` - `Salon`, `SalonRowSchema`, `SALON_SELECT`, `toSalon`
- `src/app/api/twilio/sms/route.ts` - paused path
- `src/lib/summary.ts` - "Needs you" filter
- `src/app/dashboard/actions.ts` - `setAiPaused`
- `src/app/dashboard/forms.tsx` - `AiSwitch`
- `src/app/dashboard/page.tsx` - Overview section and subtitle

## Data / contracts

- `salons.ai_paused boolean not null default false`. Existing salons stay on.
  Owners may update it through the column grant and the existing
  "owner updates own salon" RLS policy. Webhooks read it with the secret key.
- `setAiPaused(prev: ActionState, formData: FormData): Promise<ActionState>`.
  Input `paused`: `"true"` | `"false"`, otherwise `{ ok: false, message:
  "Unknown setting." }`. DB error gives `"Could not change the AI setting."`.
  Success gives `{ ok: true, message: "" }` and revalidates `/dashboard`.
- Paused client text: `messages` row `direction: "in"`, `needs_owner: true`,
  `owner_note: null`; plus the existing `owner` alert row written by
  `notifyOwner`. Alert SMS: `[<salon>] Client <phone> needs you: AI is paused.
  They texted: <first 120 chars>`.
- Mark-as-done already works on any `needs_owner` row, so paused texts can be
  closed from Conversations with no change.

## Testing

- No test command is configured, so there are no unit tests. Gates are
  `npm run build` (includes the type check) and `npm run lint`.
- Live check (`/check`, needs the migration applied in Supabase): toggle on the
  dashboard and reload; with AI paused, send a text to the salon's Twilio number
  and confirm no AI reply, a "Needs you" item in Conversations, and an owner
  alert SMS; turn AI back on and confirm a normal AI reply; call and confirm the
  missed-call text still arrives while paused.

## Notes for the AI

- **Deploy order matters:** apply `0004_ai_paused.sql` in Supabase before
  deploying, because `SALON_SELECT` reads `ai_paused`. Without it,
  `getSalonByNumber` returns null and webhooks stop working. Say this in the
  review handoff. The user approves the migration and the deploy.
- Use the existing `Badge` and `Button`; no new switch component or dependency.
- Client text is user-controlled: render it only as React text (no HTML) and
  keep the 120-character slice in the alert.
- Keep the empty-TwiML catch path unchanged.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":6337,"specSha256":"f380c041a2968712f3961ba7e04d042aef362a69397bbb283a6432a469ef452b","branch":"refs/heads/feature/pause-ai-switch","head":"c3954b83afcd8a879cd83476b91e39033240b23c","baseRef":"refs/heads/master","baseCommit":"aa88527ddf284a8f6fc32efd645c6511d2b7e84b","sourceTree":"485891452d032b0852f1996cf61dfef8d9f54e10","landing":"local-merge","absentOptional":[]} -->

## Independent review

**Status:** passed
**Target commit:** c3954b83afcd8a879cd83476b91e39033240b23c
**Base commit:** aa88527ddf284a8f6fc32efd645c6511d2b7e84b
**Base ref:** master
**Spec hash:** f380c041a2968712f3961ba7e04d042aef362a69397bbb283a6432a469ef452b
**Prepared by:** claude
**Builder model:** claude-opus-5-5
**Requested reviewer:** claude
**Requested model:** runtime default (exact model not known until reviewer starts)
**Requested execution:** automatic
**Requested at:** 2026-11-13T02:06:48Z
**Workflow:** regular
**Check required:** no
**Reviewer adapter:** claude
**Reviewer model:** claude-opus-5-5
**Reviewer context:** fresh subagent
**Actual execution:** automatic
**Reviewed at:** 2026-11-13T02:08:20Z
**Scope:** current
**Lenses:** quality, security, performance, tests
**Verdict:** passed
**Check result:** not-required


### Commands

- `git rev-parse HEAD`: pass (equals Target commit)
- `git merge-base master c3954b8`: pass (equals Base commit)
- `shasum -a 256 blueprint/context/current-feature.md`: pass (equals Spec hash)
- `git status --porcelain --untracked-files=all`: pass (only blueprint/context/review.md differs)
- `npm run lint`: pass
- `npm run build`: pass (includes TypeScript check)
- Test command: unavailable (none configured)

### Evidence

- src/app/api/twilio/sms/route.ts:49-59: empty/keyword texts are logged and return empty TwiML before the pause check, same as before; paused path logs `in` with `needsOwner: true` and no owner note, calls `notifyOwner` with the 120-char slice, makes no `generateReply` call and adds no `twiml.message`; catch path unchanged.
- src/app/dashboard/actions.ts:123-135: `setAiPaused` validates `paused` with `z.enum(["true","false"])`, then uses `requireOwnerSalon` (server-side auth, salon from `owner_id`), sets the value explicitly (idempotent), scopes by `salonId`; messages match the spec contract; `run` revalidates `/dashboard`.
- supabase/migrations/0004_ai_paused.sql: adds `ai_paused boolean not null default false` and a column-only `grant update (ai_paused)` to `authenticated`; the existing "owner updates own salon" RLS policy (0001_init.sql:48) still limits writes to the owner's row; `owner_id`/`twilio_number` stay non-updatable.
- src/lib/summary.ts:53: "Needs you" now counts any direction; `notifyOwner` writes `owner` rows with `needs_owner` false and the unpaused `in` row is false, so no double counting; paused rows show `body` because `owner_note` is null.
- src/lib/salon.ts: `ai_paused` added to schema, select, type, and mapper; the only consumers are db.ts and dashboard/page.tsx; admin page uses its own schema (out of scope).
- src/app/dashboard/forms.tsx / page.tsx: `AiSwitch` matches the spec texts, badge colours follow existing `Badge` usage, pending/disabled state and `role="status"` errors via existing `Status`; client text is rendered only as React text.

### Findings

- None

### Remaining risk

- No test runner exists, so `setAiPaused` validation and the webhook paused branch have no automated tests; gates were build and lint only.
- The live SMS paused path (no AI reply, "Needs you" row, owner alert SMS) and the dashboard toggle persisting after reload were not exercised; Check was not required and no dev server, Supabase, or Twilio call was made.
- Deploy order: `0004_ai_paused.sql` must be applied in Supabase before deploying, or `getSalonByNumber` returns null (SMS and voice webhooks stop replying) and the dashboard shows the "No salon is linked" message. Whether the migration is applied was not checked.

## Try it now

1. Sign in at http://localhost:3000/login (or the live site after deploy) and open the dashboard.
2. Under your salon name you see a green "AI is on" badge and a "Pause AI" button.
3. Click "Pause AI". The badge turns amber ("AI is paused"), the subtitle says "Your AI is paused. Missed calls still get a text.", and the button says "Turn AI back on". Reload the page: it stays paused.
4. Click "Turn AI back on" to return to normal. Reload: the badge is green again.
5. Optional live check (sends real SMS): while paused, text the salon's Twilio number. You get no AI reply, the owner phone gets "[Salon] Client ... needs you: AI is paused. They texted: ...", and the text shows as "Needs you" in Conversations.
