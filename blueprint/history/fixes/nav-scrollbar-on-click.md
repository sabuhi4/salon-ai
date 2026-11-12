# Fix: Nav scrollbar on click

**Type:** Fix
**Status:** verified
**Branch:** fix/nav-scrollbar-on-click

## The problem

Clicking a link in the top bar (`src/components/app-header.tsx:49`) makes a
scrollbar appear in the nav row for a moment. The links use
`buttonVariants`, whose `active:translate-y-px` moves a pressed link down 1px.
The nav has `overflow-x-auto`, which also makes `overflow-y` `auto`, so the
pressed link overflows the row (measured on `/dashboard` at 1440px: nav
`clientHeight` 28, `scrollHeight` 29 while pressed) and the browser shows a
scrollbar.

## The fix

- On the nav: add `overflow-y-hidden` so the 1px press never makes the row
  scroll up and down; keep `overflow-x-auto` for the phone row.
- Add `sm:overflow-visible`: from `sm` up the links fit in one row, so the nav
  does not need to scroll at all there.
- Do not change `src/components/ui/button.tsx`: the press effect is shared by
  every button in the app.
- Must not break: the phone row still scrolls sideways at 375px, the page still
  has no sideways overflow, and the keyboard focus ring stays visible.

## Build steps

- [x] 1. Update the nav classes in `src/components/app-header.tsx`.
  **Done when:** with a link pressed, the nav cannot scroll up and down
  (computed `overflow-y` is `hidden` below `sm` and `visible` from `sm` up, and
  `scrollTop` stays 0) on desktop and at 375px; the 375px row still scrolls sideways; the focus ring
  is visible; `npm run lint` and `npm run build` pass.

## Verify

Open `/dashboard`, press and hold a top-bar link: no scrollbar appears. Repeat
at phone width and check the links still scroll sideways.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":1641,"specSha256":"344b8d4b095fe78af4fea7ae795c997aa0a4c9240052330a2488efdeb6e3535f","branch":"refs/heads/fix/nav-scrollbar-on-click","head":"58cb044290a6926b6cfa39cb1e3c8c405b570da6","baseRef":"refs/heads/master","baseCommit":"58cb044290a6926b6cfa39cb1e3c8c405b570da6","sourceTree":"d1f9e4d1547311afb09e235d8493babfd7cfec12","landing":"local-merge","absentOptional":[]} -->

## Try it now

1. Sign in at http://localhost:3000/login and open `/dashboard`.
2. Press and hold any top-bar link: no scrollbar should appear.
3. Make the window narrow: the links should still scroll sideways in their own row.
