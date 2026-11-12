# Fix: Public pages have no way back to Home

**Type:** Fix
**Status:** verified
**Branch:** fix/public-pages-have-no-way-back-to-home

## The problem

Since feature 9, `/` is the public landing page, but the other public pages
never link to it. The `Brand` logo points to `/support` on Privacy, Terms and
Support (`src/app/legal-page.tsx`) and to `/login` on Login, Forgot password and
Reset password. The shared `SiteFooter` has Privacy, Terms, Support and Owner
login, but no Home. A visitor who opens Privacy from the landing page cannot get
back except with the browser Back button.

## The fix

- Point the `Brand` logo to `/` on every public page: `src/app/legal-page.tsx`,
  `src/app/login/page.tsx`, `src/app/forgot-password/page.tsx`,
  `src/app/reset-password/page.tsx`.
- Add a "Home" link (to `/`) as the first item in `src/components/site-footer.tsx`.
- Must not change: the dashboard and admin header (`app-header.tsx`, logo stays
  `/dashboard` or `/admin`), the `Brand` default, auth flows, or page layout.
  No new components or dependencies.

## Build steps

- [x] 1. Change the four `Brand href` values to `/` and add the footer Home link.
  Done when: `grep -rn "<Brand" src` shows `/` for every public page, the footer
  shows Home first, and `npm run lint` and `npm run build` pass.

## Verify

Open `/privacy`, `/terms`, `/support`, `/login` and `/forgot-password`: clicking
the Salon AI logo or the footer "Home" link opens the landing page. The
dashboard logo still goes to `/dashboard`.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":1514,"specSha256":"c1768d83eaf77cc02b86c2081d4eaf3431149b8c01ebdd4730605e3a645b2cf2","branch":"refs/heads/fix/public-pages-have-no-way-back-to-home","head":"2731ff8fe2e8287acef5fc8b2049340edbd5ecea","baseRef":"refs/heads/master","baseCommit":"2731ff8fe2e8287acef5fc8b2049340edbd5ecea","sourceTree":"b5e3008459bf1b7110787e25494869811df99058","landing":"local-merge","absentOptional":[]} -->

## Try it now

Open http://localhost:3000/privacy (or the live site), then click the Salon AI logo or the footer "Home" link. Both open the landing page. The dashboard logo still goes to /dashboard.
