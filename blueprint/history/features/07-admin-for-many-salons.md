# Feature: Admin for many salons

**From build-plan:** feature 7
**Build attempt:** 1
**Branch:** feature/admin-for-many-salons
**Status:** verified

## Goal

Give the operator an `/admin` area to add salons (inviting the owner by email),
see all salons, set each salon's Twilio number and owner phone, and read and
close support tickets, so new salons no longer need hand-run SQL.

## In scope

- Operator access by allow-listed email in a new `ADMIN_EMAILS` env var.
- `/admin` page (one page, three cards): Add salon, Salons, Support tickets.
- Add salon: owner email, salon name, Twilio number (optional), owner phone
  (optional). Sends a Supabase invite email and creates the `salons` row.
- Salons list: name, owner email, Twilio number, owner phone, message count,
  created date; per-row form to edit Twilio number and owner phone.
- Support tickets list (open first, then closed, newest first) with a Close
  button on open tickets.
- After sign-in, an admin email goes to `/admin`; everyone else to `/dashboard`.

## Out of scope

- Shared navigation between pages (feature 8).
- Editing salon name, hours, services, or notes from admin (owners do this).
- Deleting salons or users, reopening tickets, replying to tickets.
- Buying Twilio numbers or setting their webhooks in the Twilio console.
- Billing, multi-operator roles, an admins table, audit logs.

## Build loop

`workflow.stepReview` is `feature`: build all steps, then present one review
packet. `workflow.checkpointCommits` is `disabled`: no step commits.
`/complete` creates the feature commit. This feature touches auth and the
secret-key client, so the `when-sensitive` independent review gate applies.

## Build steps

- [x] 1. **Admin gate.** Add `ADMIN_EMAILS` to `src/lib/env.ts` (optional,
  comma-separated, trimmed, lowercased; missing or empty means no admins) and to
  `.env.example`. Add `src/lib/admin.ts` with `isAdminEmail(email)` and
  `requireAdmin()`: uses `createClient()` + `auth.getUser()`, requires
  `user.email` in the list and `user.email_confirmed_at` set. Add
  `src/app/admin/page.tsx` (dynamic via `connection()`, Suspense loading text,
  header like the dashboard with Sign out): signed out → `redirect("/login")`;
  signed in but not admin → `notFound()`. Add `/admin/:path*` to the
  `src/proxy.ts` matcher and redirect check. In `signIn`, redirect admin emails
  to `/admin`.
  **Done when:** with your email in `ADMIN_EMAILS`, sign-in lands on `/admin`;
  an owner account gets a 404 at `/admin`; signed out, `/admin` goes to
  `/login`; `npm run lint` and `npm run build` pass.

- [x] 2. **Salons list and edit.** In `src/app/admin/page.tsx` load salons with
  `createAdminClient()` (`id, name, owner_id, twilio_number, owner_phone,
  created_at, messages(count)`, newest first) and owner emails from one
  `auth.admin.listUsers({ perPage: 1000 })` call. Add
  `src/app/admin/actions.ts` (`"use server"`) with `updateSalonNumbers` and
  `src/app/admin/forms.tsx` (client, `useActionState`, inline status like the
  dashboard forms).
  **Done when:** all salons show with counts; an empty list shows "No salons
  yet."; saving a new Twilio number updates the row; a number already used by
  another salon shows "This Twilio number is already used by another salon.";
  a bad phone shows the E.164 message; lint and build pass.

- [x] 3. **Add salon with invite.** Add `createSalon` action and form. Order:
  validate → check the Twilio number is free → `auth.admin.inviteUserByEmail`
  with `redirectTo` `${PUBLIC_BASE_URL}/auth/confirm?next=/reset-password` →
  insert the salon row. If the insert fails, call `auth.admin.deleteUser` on the
  new user and return an error so the operator can retry. Manual Supabase step
  (you do this, not the code): set the Invite user email template link to
  `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/reset-password`
  and make sure Site URL is the Vercel URL.
  **Done when:** adding a salon with a new email sends an invite, the salon
  shows in the list, and the link lets the owner set a password and see their
  dashboard; an existing email shows "This email already has an account.";
  lint and build pass.

- [x] 4. **Support tickets.** Load up to 200 tickets with `createAdminClient()`
  (open first, then newest first). Show name, contact, topic label from
  `src/app/support/topics.ts`, message, status badge, date. Add `closeTicket`
  action (`status = 'closed'` where `id` and `status = 'open'`).
  **Done when:** tickets from `/support` appear; Close moves a ticket to
  closed; no tickets shows "No support tickets yet."; lint and build pass.

- [x] 5. **Repair review findings F-01, F-02, F-03.** F-01: in `createSalon`,
  after the invite, return "This email already has a salon." when a salon
  already has that `owner_id`; on insert failure, call `deleteUser` only when no
  salon exists for that user (never when the check fails); map an `owner_id`
  conflict to the has-salon message, not the Twilio one. F-02: in `src/proxy.ts`,
  a signed-in user whose JWT email is not in `ADMIN_EMAILS` is rewritten to a
  real 404 at `/admin` (the page check stays; `cacheComponents` blocks request
  data outside Suspense in the page). F-03: the coding standard and the
  `createAdminClient` comment name operator `/admin` use behind `requireAdmin()`.
  **Done when:** re-adding a pending-invite email never deletes a user who owns
  a salon and shows the has-salon message; an owner at `/admin` gets HTTP 404;
  lint and build pass.

## Files / areas

- `src/lib/env.ts`, `.env.example` - `ADMIN_EMAILS`
- `src/lib/admin.ts` (new) - admin check
- `src/app/admin/page.tsx`, `actions.ts`, `forms.tsx` (new)
- `src/proxy.ts` - matcher and signed-out redirect for `/admin`
- `src/app/login/actions.ts` - post-sign-in redirect
- Reused: `src/lib/supabase/server.ts`, `src/components/field.tsx`,
  `src/components/ui/*`, `src/app/support/topics.ts`, `src/app/auth/confirm/route.ts`,
  `/reset-password`

## Data / contracts

- No migration. Writes use the secret-key client (`createAdminClient`), which
  bypasses RLS, so **every admin page load and every admin action calls
  `requireAdmin()` first**; actions never trust a hidden field for identity.
- `ADMIN_EMAILS`: e.g. `me@example.com,other@example.com`; compared lowercase.
- Phone fields: empty string → `null`, else E.164 `^\+[1-9]\d{6,14}$` (same as
  the dashboard). Twilio number unique; Postgres `23505` maps to the duplicate
  message above.
- Create salon input: `email` (z.email), `name` (trim, 1-100), `twilioNumber`,
  `ownerPhone`. New row uses table defaults for address, booking_url, hours,
  notes.
- Ids from forms: `z.uuid()`; bad id → "Unknown salon." / "Unknown ticket."
- Actions return the existing `ActionState` `{ ok, message }`; on success
  `revalidatePath("/admin")`. Errors log with `[admin]` and return a short
  message, never raw Supabase text.

## Testing

No test command is configured, so there is no test gate. Each step runs
`npm run lint` and `npm run build`. Behavior is checked by hand in the running
app (or `/check`); the invite email needs a real inbox and the manual template
change, so it is not proven until you try it.

## Notes for the AI

- Read the Next.js 16 docs in `node_modules/next/dist/docs/` for `notFound`,
  `connection`, and Server Actions before coding.
- Ticket name, contact, and message are public user input: render as plain React
  text (`whitespace-pre-wrap` for message), never as HTML or as links.
- Each form field uses `Field` with a matching `id`; show the action message
  inline (`role="status"`) like the dashboard forms; reset the add form only on success.
- Keep the page plain and like the dashboard (max-w-3xl cards, light and dark).
- `PUBLIC_BASE_URL` comes from `getEnv()` (Twilio env group), as in
  forgot-password.
- After this feature, the overview's open questions on operator sign-in and
  "add salons" scope are answered (env allow-list; invite by email); record that
  in `project-plan.md` and re-run `/overview` during or after `/complete`.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":8086,"specSha256":"afc33d930a13e0f993e2fd944c0bc1fdab747475b40423f8a04b430674bd46cb","branch":"refs/heads/feature/admin-for-many-salons","head":"121b4f0260da9debba9df455c1038bed78552b51","baseRef":"refs/heads/master","baseCommit":"6ad299469c9c779b44b4cb1227a5b97e4e35b162","sourceTree":"b4bb988c8f5dc4e6ba017403aee61540247d8f17","landing":"local-merge","absentOptional":[]} -->

## Findings

### 7/F-01 [P1] closed - Re-adding a pending-invite email deletes the existing owner and their salon

**File:** src/app/admin/actions.ts:224-240
**Found:** 2026-11-04 by /audit independent current (scope: current; lens: security, quality)
**Why it matters:** Supabase Auth `inviteUserByEmail` rejects an email only when the existing user is confirmed; for an invited-but-not-yet-accepted user it re-sends the invite and returns that same user. Adding the salon again (a natural "resend invite" move) makes the insert hit the `salons.owner_id` unique constraint (23505), and the cleanup calls `auth.admin.deleteUser(invited.user.id)` on the pre-existing user. `salons.owner_id` references `auth.users` with `on delete cascade` (supabase/migrations/0001_init.sql:6), and services/messages cascade from salons, so the original salon, services, and message history are deleted. Every 23505 also maps to `NUMBER_TAKEN`, so the operator sees the wrong message.
**Suggested fix:** Before deleting, check for an existing `salons` row with `owner_id = invited.user.id` (or check before inviting); if one exists, return "This email already has a salon." and delete nothing. Only call `deleteUser` when no salon row exists for that user. Map an owner_id conflict to that message, not `NUMBER_TAKEN`. No current requirement is lost.
**Resolution:** Fixed in createSalon: returns "This email already has a salon." when the invited user already owns a salon; on insert failure deletes the user only when a fresh check shows no salon (a failed check keeps the user); owner_id conflicts map to the has-salon message. Lint and build pass; not run against live Supabase.
Closed 2026-11-04 by independent review (fresh subagent, claude-opus-5-5) at 121b4f0: src/app/admin/actions.ts:79-108 checks `ownsSalon()` right after the invite and returns HAS_SALON before any insert or delete; the failure path deletes only when a re-check resolves to "no salon" (rejection maps to false, so a failed check keeps the user); the default constraint name `salons_owner_id_key` contains `owner_id`, so the message mapping holds. A concurrent double-add now leaves the winner's salon intact. No new defect introduced.

### 7/F-02 [P3] closed - Non-admin at /admin gets HTTP 200 and the admin page shell, not a 404

**File:** src/app/admin/page.tsx:479-481
**Found:** 2026-11-04 by /audit independent current (scope: current; lens: quality, security)
**Why it matters:** The spec says an owner "gets a 404 at `/admin`". `notFound()` runs inside `<Suspense>` after `await connection()`, so streaming has started and the status stays 200 with a noindex meta (node_modules/next/dist/docs/01-app/02-guides/streaming.md, "Status codes"). The admin header (brand, Sign out) also renders for non-admins. No admin data is exposed.
**Suggested fix:** Run `await connection()` and the `getAdminUser()` redirect/notFound check in `AdminPage` before the header and Suspense boundary, or update the spec wording to accept a 200. No current requirement is lost.
**Resolution:** Fixed in src/proxy.ts: a signed-in user whose JWT email is not in ADMIN_EMAILS is rewritten to /404 with status 404 before the page streams; the page check stays. Lint and build pass; HTTP status not yet observed at runtime.
Closed 2026-11-04 by independent review (fresh subagent, claude-opus-5-5) at 121b4f0: src/proxy.ts:35-42 rewrites signed-in non-allow-listed users to `/404`, which matches no route and renders the not-found page before any streaming; streaming.md:673 documents proxy rewrites as the way to keep a real status. Matcher includes `/admin/:path*`. Residual: an unconfirmed account with an allow-listed email passes the proxy and still gets a streamed 200 notFound (no data exposed); runtime status not observed (no dev server in this review). Cache-header lead tracked separately as F-05.

### 7/F-03 [P3] closed - Coding standards still limit createAdminClient to webhooks and cron

**File:** blueprint/context/coding-standards.md:51
**Found:** 2026-11-04 by /audit independent current (scope: current; lens: quality)
**Why it matters:** The standard says `createAdminClient()` is only for webhooks, cron, and server-only tables, and src/lib/supabase/server.ts:25 says "for Twilio webhooks". The approved `/admin` use behind `requireAdmin()` is not reflected, so the rule that makes it safe is not written down.
**Suggested fix:** Add "and operator `/admin` pages and actions, which must call `requireAdmin()` first" to the standard and the comment. No current requirement is lost.
**Resolution:** Fixed: coding-standards.md and the createAdminClient comment now name operator /admin pages and actions behind requireAdmin().
Closed 2026-11-04 by independent review (fresh subagent, claude-opus-5-5) at 121b4f0: coding-standards.md:51 and src/lib/supabase/server.ts:24-25 both name operator /admin pages and actions behind requireAdmin(); every createAdminClient use in src/app/admin goes through `run()` (requireAdmin first) or follows the page's getAdminUser check.

## Independent review

**Status:** passed
**Target commit:** 121b4f0260da9debba9df455c1038bed78552b51
**Base commit:** 6ad299469c9c779b44b4cb1227a5b97e4e35b162
**Base ref:** master
**Spec hash:** afc33d930a13e0f993e2fd944c0bc1fdab747475b40423f8a04b430674bd46cb
**Prepared by:** claude
**Builder model:** claude-opus-5-5
**Requested reviewer:** claude
**Requested model:** claude-opus-5-5
**Requested execution:** automatic
**Requested at:** 2026-11-04T04:26:07Z
**Workflow:** regular
**Check required:** no
**Reviewer adapter:** claude
**Reviewer model:** claude-opus-5-5
**Reviewer context:** fresh subagent
**Actual execution:** automatic
**Reviewed at:** 2026-11-04T04:28:24Z
**Scope:** current
**Lenses:** quality, security, performance, tests
**Verdict:** passed
**Check result:** not-required

## Handoff

Review the active spec and the complete `6ad299469c9c779b44b4cb1227a5b97e4e35b162..121b4f0260da9debba9df455c1038bed78552b51` delta in a fresh
session or isolated subagent without the builder conversation. Run all Audit lenses from scratch.
Run Check when required above. Do not edit product code, accept findings, or
reuse the existing findings as the review scope.

## Commands

- `npm run lint`: pass
- `npm run build`: pass (TypeScript OK, 15 pages, /admin partial prerender)
- test command: unavailable (none configured)

## Evidence

- Preflight: HEAD, merge base from `master`, spec SHA-256 (tracked spec) and clean tree (only review.md and findings.md modified) all match the request.
- Reviewed src/app/admin/{actions.ts,forms.tsx,page.tsx}, src/lib/admin.ts, src/lib/env.ts, src/proxy.ts, src/app/login/actions.ts, src/lib/supabase/server.ts, .env.example, plus callers and contracts: supabase/migrations/0001_init.sql and 0003_support_tickets.sql (unique constraints, text status ordering), src/app/auth/confirm/route.ts and src/app/reset-password (invite flow).
- Every admin action runs `requireAdmin()` (Supabase `getUser`, confirmed email, allow-list) before using the secret-key client; the page re-checks with `getAdminUser()`; ids are `z.uuid()`; ticket text renders as plain React text.
- Next 16 docs: streaming.md "Status codes" and line 673 (proxy rewrite keeps a real status) support the F-02 repair.
- Commit 7724e7b (Blueprint workflow files) was reviewed for standards drift only; it contains no application code.

## Findings

- F-01 [P1] closed, F-02 [P3] closed, F-03 [P3] closed
- F-04 [P3] open: proxy coding standard is out of date
- F-05 [P3] unverified: admin 404 rewrite drops Supabase cache headers

## Remaining risk

- No test command is configured, so there are no automated tests for the admin actions or the allow-list parsing.
- Check was not run: the HTTP 404 at /admin, the invite email and template, and Supabase re-invite behavior were not observed at runtime.
- An unconfirmed account with an allow-listed email passes the proxy and gets a streamed 200 notFound (no data exposed).
- Admin access depends on Supabase email confirmation staying on; confirm the public sign-up and confirm-email settings in the deployed project.

## Try it now

Not observed by the builder or reviewer; these are manual steps.

1. Add `ADMIN_EMAILS=<your email>` to `.env.local` (and to Vercel for production), then run `npm run dev`.
2. In Supabase, set the Invite user email template link to
   `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/reset-password`,
   make sure Site URL is the Vercel URL, and keep "Confirm email" on.
3. Sign in at `/login` with your admin email: you land on `/admin`.
4. Add a salon with a test email you can read: the salon appears under Salons and an invite email arrives.
5. Open the invite, set a password: you land on that owner's `/dashboard`.
6. As that owner, open `/admin`: you get a 404.
7. Send a ticket from `/support`, then close it in `/admin`: it moves to Closed.
