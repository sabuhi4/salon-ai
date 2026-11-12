# Fix: Services and prices minutes header

**Type:** Fix
**Status:** verified
**Branch:** fix/services-and-prices-minutes-header

## The problem

On `/dashboard`, the "Services and prices" card shows each service as a row of
three inputs (name, price, minutes) with no visible column labels. The third
column (how long the service takes, in minutes) is unclear to owners. The only
labels are hidden `aria-label`s and the `30` placeholder in the add row
(`src/app/dashboard/forms.tsx`, `ServiceRow` and `AddServiceForm`).

## The fix

- Add a small header row above the services list with the labels
  **Service**, **Price**, **Minutes** (empty last column for the buttons).
- Use the same `serviceGrid` class from `src/app/dashboard/forms.tsx` so the
  labels line up with the inputs on mobile and desktop. Export a small
  `ServiceHeader` component from that file and render it in
  `src/app/dashboard/page.tsx` just above the `<ul>`.
- Mark the header `aria-hidden="true"`: each input already has an `aria-label`,
  so screen readers must not hear the labels twice.
- Show the header even when there are no services, so it also labels the add row.
- Must not change form fields, actions, validation, or the existing aria labels.

## Build steps

- [x] 1. Add `ServiceHeader` and render it above the services list.
  **Done when:** the card shows "Service · Price · Minutes" aligned over the
  three inputs on a phone width and on desktop; `npm run lint` and
  `npm run build` pass.

- [x] 2. **Revision (user chose TanStack Table):** the step 1 grid header did not
  line up, because the button column had no fixed width. Replace the service
  rows, header and add row with `src/app/dashboard/services-table.tsx`, which
  uses `@tanstack/react-table@9.3.1` (a new dependency the user approved). It
  renders a real `<table>` with fixed column widths, and each row's inputs
  join that row's form through the `form` attribute. Remove `ServiceHeader`,
  `ServiceRow`, `AddServiceForm` and `serviceGrid` from `forms.tsx`.
  **Done when:** the header lines up over the inputs on phone and desktop; save,
  delete and add still work; lint and build pass.

## Verify

Sign in as an owner, open `/dashboard`, and look at "Services and prices": the
header labels sit over the name, price, and minutes columns, in light and dark
themes and at phone width.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":2351,"specSha256":"3b2d28019bfb5c13bfdbd7345c665f6c34eb5f4483a3a48031e35a7f5b9e5313","branch":"refs/heads/fix/services-and-prices-minutes-header","head":"f6747ed9c8725545137611c37c7e89af339a565b","baseRef":"refs/heads/master","baseCommit":"f6747ed9c8725545137611c37c7e89af339a565b","sourceTree":"75376fed14518df5d8b71f2988d367cd90bfb789","landing":"local-merge","absentOptional":[]} -->

## Try it now

1. Run `npm run dev` and sign in as a salon owner at http://localhost:3000/login.
2. Open `/dashboard` and find the "Services and prices" card.
3. Expect a header row reading **Service · Price · Minutes** that lines up over the three inputs, also at phone width (about 375px).
4. Change a price and save, add a new service, then delete it; each action should still work.
