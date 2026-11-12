# Feature: Public landing page

**From build-plan:** feature 9
**Build attempt:** 1
**Branch:** feature/public-landing-page
**Status:** verified

## Goal

Salon owners who find Salon AI on Instagram open `/` and see, on one simple page,
what the product does, the demo video, the price, and a button to message us on
Instagram. The page shows no personal data and no town name.

## In scope

- New public page at `/` (`src/app/page.tsx`), replacing the `/` to `/dashboard`
  redirect in `next.config.ts`.
- Sections, top to bottom:
  1. Header: `Brand` linking to `/`, and a "Log in" link to `/login`.
  2. Hero: headline "Never lose a client to a missed call", one short line about
     texting callers back and answering prices and hours, a primary button
     "Message us on Instagram", and the note "First month free".
  3. Demo video: the existing 16:9 demo MP4 with a poster image.
  4. How it works: three short steps (missed call gets a text, AI answers from
     your prices and hours, hard questions go to you).
  5. Price: "First month free, then $49/month. No contract."
  6. Footer: existing `SiteFooter` (Privacy, Terms, Support, Owner login).
- Public pages show the neutral contact email: `LEGAL.contactEmail` becomes
  `northfieldlabs.ai@gmail.com`, and `LEGAL.updated` becomes "November 11, 2026".
  `LEGAL.operator` becomes "Northfield Labs" and `LEGAL.location` becomes "USA"
  (user decision 2026-11-11: never show personal data on any page).
- Page metadata: title and description for the landing page.
- Light and dark themes, phone width (375px) without sideways scroll.

## Out of scope

- Custom domain, analytics, SEO extras (Open Graph image, sitemap).
- Sign-up or contact form on the landing page; billing.
- Changing the dashboard, admin, or auth flows.

## Build loop

`workflow.stepReview` is `feature`: build all steps, then one review packet.
`workflow.checkpointCommits` is `disabled`: no step commits. `/complete` makes the
feature commit.

## Build steps

- [x] 1. **Video assets.** Copy the approved 16:9 demo video to
  `public/demo/salon-ai-demo.mp4` and save one frame as
  `public/demo/salon-ai-demo-poster.jpg` (made with ffmpeg from the video).
  Done when: both files exist, the MP4 is under 3 MB, and neither shows personal
  data (fake "Demo Salon", 555 number, demosalon.example only).
- [x] 2. **Landing page and route.** Add `src/app/page.tsx` (Server Component, no
  request-time data, so it stays static) with the sections above, using
  `Brand`, `buttonVariants`, `Card`, `SiteFooter`, and lucide icons. Remove the
  `/` redirect (and its comment) from `next.config.ts`. The Instagram button is an
  external `<a>` to `https://www.instagram.com/northfieldlabs.ai/` with
  `target="_blank" rel="noopener noreferrer"`. The video uses
  `<video controls muted playsInline preload="metadata" poster=...>` with an
  `aria-label` that describes it, and a short text fallback inside the tag.
  Done when: `npm run build` lists `/` as static, `/` returns 200 and no longer
  redirects, and a search of `/` HTML finds no real name, personal email, phone
  number, or town name.
- [x] 3. **Neutral contact email.** In `src/lib/legal.ts` set `contactEmail` to
  `northfieldlabs.ai@gmail.com`, `operator` to "Northfield Labs", `location` to
  "USA", and `updated` to "November 11, 2026".
  Done when: `/privacy`, `/terms`, and `/support` show the new email and no page
  under `src/` still renders the old personal email.
- [x] 4. **Checks.** Run `npm run lint` and `npm run build`; check `/` in the
  browser at desktop and 375px width, in light and dark mode; click "Log in"
  (goes to `/login`) and check the Instagram link target. Confirm that a
  signed-in owner opening `/` sees the landing page and reaches the dashboard
  through "Log in" (check whether `/login` sends signed-in users to
  `/dashboard`; if it doesn't, the link label stays "Log in" and that is
  acceptable).
  Done when: lint and build pass and the browser checks are recorded.

## Files / areas

- `src/app/page.tsx` (new)
- `next.config.ts` (remove the `/` redirect)
- `src/lib/legal.ts` (contact email, updated date)
- `public/demo/salon-ai-demo.mp4`, `public/demo/salon-ai-demo-poster.jpg` (new)
- Reused: `src/components/brand.tsx`, `src/components/site-footer.tsx`,
  `src/components/ui/button.tsx`, `src/components/ui/card.tsx`

## Data / contracts

- No database, auth, or API changes. The page has no user input.
- `src/proxy.ts` matcher does not include `/`, so the page runs no session code.
- Instagram link: `https://www.instagram.com/northfieldlabs.ai/` (profile page with a Message button for
  @northfieldlabs.ai). Price text must match the plan: first month free, then
  $49/month, no contract.

## Testing

No test runner is configured, and this is UI only. Evidence: `npm run lint`,
`npm run build` (route table shows `/` static), `curl` status of `/`, and browser
screenshots at desktop and 375px in both themes.

## Notes for the AI

- Read `node_modules/next/dist/docs/` for `redirects` and static pages before
  editing, per AGENTS.md.
- Follow coding standards: no inline styles, Tailwind tokens only, no em dashes
  in copy or comments, comments only for why.
- Copy is short, plain English for busy salon owners. Never mention a city or
  any town. No personal name or personal email on `/`.
- Use the existing primary color and shadcn look so the page matches the app and
  the Instagram logo.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":5440,"specSha256":"070c52aa0cc857b42a7b3c5570606d38139f45bc2ccea681ee90b10270c2c67d","branch":"refs/heads/feature/public-landing-page","head":"c49c98a914fe1770a74f2e9b72493da9e4a49d39","baseRef":"refs/heads/master","baseCommit":"c49c98a914fe1770a74f2e9b72493da9e4a49d39","sourceTree":"9a9dd367791924a32c28857a8df52d185a2845ba","landing":"local-merge","absentOptional":[]} -->

## Try it now

1. Open http://localhost:3000/ (or the live site after deploy). You should see the Salon AI landing page, not the dashboard.
2. Play the demo video. It shows only fake data (Demo Salon, a 555 number).
3. Click "Message us on Instagram". It opens the @northfieldlabs.ai profile in a new tab.
4. Open /privacy and /terms. They say "operated by Northfield Labs (USA)" and show northfieldlabs.ai@gmail.com, with no personal name or town.
