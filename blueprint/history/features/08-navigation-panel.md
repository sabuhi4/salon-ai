# Feature: Navigation panel

**From build-plan:** feature 8
**Build attempt:** 1
**Status:** verified
**Branch:** feature/navigation-panel

## Goal

Owners and the operator get one shared top bar on `/dashboard` and `/admin`.
It has links that jump to the dashboard sections (Overview, Conversations,
Services, Salon info), an Admin link that only operators see, and Sign out.
Decided with the user on 2026-11-11: **top bar** (not a sidebar), and links go
to **sections of the one dashboard page** (no new pages).

## In scope

- New shared server component `src/components/app-header.tsx` that replaces the
  two copied `<header>` blocks in `src/app/dashboard/page.tsx` and
  `src/app/admin/page.tsx`.
- Links, in page order: **Overview** (`/dashboard#overview`), **Conversations**
  (`/dashboard#conversations`), **Services** (`/dashboard#services`), **Salon
  info** (`/dashboard#salon-info`). They use `/dashboard#...` hrefs so they also
  work from `/admin`.
- **Admin** link (`/admin`) shown only when `getAdminUser()` from
  `src/lib/admin.ts` says `isAdmin` (confirmed email in `ADMIN_EMAILS`).
- Sign out stays a `<form action={signOut}>` button, same as today.
- Section `id`s on the dashboard: `overview` (title + stats block),
  `conversations`, `services`, `salon-info` (the three cards), each with a
  scroll margin so the sticky bar does not cover the section title.
- Phone width (375px): brand and Sign out on the first row; links on a second
  row that scrolls sideways if needed. From `sm` up: one row.
- Light and dark themes through the existing tokens.

## Out of scope

- A sidebar, slide-out menu, or hamburger button.
- Splitting the dashboard into separate pages.
- Highlighting the section you scrolled to (scroll spy).
- The header on public pages (`legal-page.tsx`, `/login`, `/support`) and the
  footer; they stay as they are.
- Any change to auth, the proxy, or admin access rules. The Admin link is only a
  convenience: `/admin` keeps its own proxy and page checks.

## Build loop

`workflow.stepReview` is `feature` and checkpoint commits are disabled: build
all steps, run checks once at the end, then one review packet. `/complete`
makes the commit.

## Build steps

- [x] 1. **Shared top bar.** Create `src/components/app-header.tsx` with a
  `page: "dashboard" | "admin"` prop. It renders the sticky header (same classes
  as today), `<Brand>` (href `/dashboard` or `/admin` from `page`), a
  `<nav aria-label="Main">` with the four section links and the Admin link, and
  the Sign out form. Links are `next/link` styled with
  `buttonVariants({ variant: "ghost", size: "sm" })`. The Admin link gets
  `aria-current="page"` when `page` is `"admin"`. The Admin link reads the user,
  so it lives in its own small server component inside `<Suspense fallback={null}>`
  and calls `connection()` first (the page uses partial prerender; reading the
  session outside Suspense breaks the build). Replace both page headers with
  `<AppHeader page="..." />`.
  **Done when:** `/dashboard` and `/admin` show the same bar; the Admin link
  appears only for an operator; Sign out still works; `npm run lint` and
  `npm run build` pass.

- [x] 2. **Section targets and phone layout.** Add the four `id`s and a scroll
  margin (for example `scroll-mt-28`) in `src/app/dashboard/page.tsx`. Make the
  link row wrap to its own sideways-scrolling row below `sm`.
  **Done when:** each link jumps to its section with the title visible below the
  bar, from `/dashboard` and from `/admin`; at 375px nothing overflows the page
  sideways; keyboard Tab reaches every link with a visible focus ring; lint and
  build pass.

## Files / areas

- `src/components/app-header.tsx` (new)
- `src/app/dashboard/page.tsx` (header swap, section ids)
- `src/app/admin/page.tsx` (header swap only)
- Reused: `src/components/brand.tsx`, `src/components/ui/button.tsx`
  (`buttonVariants`), `src/lib/admin.ts` (`getAdminUser`),
  `src/app/login/actions.ts` (`signOut`)

## Data / contracts

- No database, API, or env changes.
- Operator test reuses the existing `ADMIN_EMAILS` allow-list.

## Testing

- No test command is configured, so there are no unit tests.
- Checks: `npm run lint`, `npm run build`.
- Browser check (by `/check` or by hand, needs a running dev server): sign in as
  an owner and as an operator; click each link; repeat at 375px width and in
  dark mode.
- States: signed out (proxy sends to `/login`, unchanged); owner (no Admin
  link); operator (Admin link); owner with no salon linked (dashboard error text
  shows, links still render and simply find no target); Admin user lookup fails
  (link is hidden, page still works).

## Notes for the AI

- Read `node_modules/next/dist/docs/` for `connection()` and Suspense rules
  before writing the Admin link component; this Next version differs.
- Keep the header a Server Component; no `"use client"` is needed.
- Do not add a new dependency or a nav config file; the five links are a small
  constant array in `app-header.tsx`.
- After this feature, the plan's open TODO "sidebar or top bar" is answered;
  offer the user a `project-plan.md` update and `/overview` at `/complete`.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":5161,"specSha256":"95f7c891181251f28bcf4aeec66a0af86beddf078484bf8d02b996b189a9dd1b","branch":"refs/heads/feature/navigation-panel","head":"4c1c1f2683bebeb241ba2eeedd49099ead2167c7","baseRef":"refs/heads/master","baseCommit":"4c1c1f2683bebeb241ba2eeedd49099ead2167c7","sourceTree":"2cc95b54e06866ae836c152161ebd10ef2fd6300","landing":"local-merge","absentOptional":[]} -->

## Try it now

1. Sign in as an owner at http://localhost:3000/login and open `/dashboard`.
2. Click Overview, Conversations, Services and Salon info. Each one should scroll to its card, with the title under the bar.
3. Make the window narrow. The links should move to a second row that scrolls sideways.
4. Sign in as an operator (an email in `ADMIN_EMAILS`). You should see an Admin link, and on `/admin` it should be marked as the current page.
