# Fix: Landing page polish

**Type:** Fix
**Status:** verified
**Branch:** fix/landing-page-polish

## The problem

A full review with the `make-interfaces-feel-better` skill on 2026-11-11 found
3 MEDIUM and 4 LOW issues on the landing page and the shared button:

| # | Severity | Location | Problem |
|---|---|---|---|
| 1 | MEDIUM | `src/components/site-footer.tsx` | Footer links are `text-xs`, about 16px tall: too small to tap |
| 2 | MEDIUM | `src/app/page.tsx:53` | "Log in" uses `size: "sm"` (28px tall) |
| 3 | MEDIUM | `src/app/page.tsx:41` | Main Instagram button is 36px tall, under the 44px touch target |
| 4 | LOW | `src/components/ui/button.tsx:6` | `transition-all` animates every property |
| 5 | LOW | `src/components/ui/button.tsx:6` | Press feedback is `translate-y-px`, not `scale(0.96)` |
| 6 | LOW | `src/app/page.tsx:83` | Video outline uses a tinted `ring-foreground/10`, not pure black/white |
| 7 | LOW | `src/app/page.tsx:101` | "How it works" card text has no `text-pretty` |

## The fix

1. Footer: give each `SiteFooter` link `py-3.5` (44px tap height) without
   changing its text size; keep the row wrapping on phones (`flex-wrap`, keep
   the gap).
2. "Log in": `size: "lg"` plus a pseudo-element that extends the tap area to at
   least 44px tall (`relative after:absolute after:-inset-y-1 after:inset-x-0`),
   so the header height stays `h-14`.
3. Instagram button (landing page only, both places): `h-11 px-5 text-base`
   (44px).
4. Button base: replace `transition-all` with
   `transition-[color,background-color,border-color,box-shadow,scale]`.
5. Button press: replace `active:not-aria-[haspopup]:translate-y-px` with
   `active:not-aria-[haspopup]:scale-[0.96]`. Scale shrinks the button, so it
   cannot bring back the nav scrollbar that `translate-y-px` caused (see fix
   `nav-scrollbar-on-click`).
6. Video: `outline outline-1 -outline-offset-1 outline-black/10
   dark:outline-white/10` instead of `ring-1 ring-foreground/10`.
7. Card description: add `text-pretty`.

Must not change: colors, copy, layout of the dashboard and admin, button
variants and sizes elsewhere. Items 4 and 5 change every button in the app
(about 10 files use it); this is intended and must be checked on `/dashboard`.
No new dependencies.

## Build steps

- [x] 1. Apply items 1-7.
  Done when: `npm run lint` and `npm run build` pass; in the browser at 375px the
  Instagram button measures 44px tall, "Log in" and each footer link have at
  least a 44px tap area; pressing a button shrinks it slightly and the
  dashboard top bar shows no scrollbar while a link is pressed; the video
  outline is pure black (light) and pure white (dark).

## Verify

Open `/` on a phone width: tap "Log in", the footer links and the Instagram
button easily. Press any button on `/` and `/dashboard`: it shrinks a little and
springs back. Toggle dark mode: the video edge shows a faint white line.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":2911,"specSha256":"17a95ccb597d8496842bedf50fb4fd81f6171d357f17796ce9dd5e75be281d76","branch":"refs/heads/fix/landing-page-polish","head":"763f0c45f006fcbb6bb459419216299259d43cc0","baseRef":"refs/heads/master","baseCommit":"763f0c45f006fcbb6bb459419216299259d43cc0","sourceTree":"4faf264981e00d0e0d8d7e41b35ddac3c6755c7f","landing":"local-merge","absentOptional":[]} -->

## Try it now

Open http://localhost:3000/ at phone width and press the Instagram button: it shrinks a little and springs back. The footer links and Log in are easy to tap. Sign in and press a dashboard button: same effect, with no scrollbar on the top bar.
