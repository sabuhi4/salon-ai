# Coding Standards

> Matched to the salon-ai code by `/adopt`. Edit when conventions change.

## TypeScript

- Strict mode (`tsconfig.json`)
- No `any`; use `unknown` and parse with Zod
- Prefer arrow functions, `Readonly<...>` input types, and small pure helpers
- Route handlers and exported functions declare return types (`Promise<Response>`, `Promise<ActionState>`)
- Import with the `@/` alias for `src/`

## Next.js 16

- App Router in `src/app/`; Server Components by default, `"use client"` only for interactive forms and lists
- Read `node_modules/next/dist/docs/` before using a Next.js API; this version differs from older training data
- Middleware is `src/proxy.ts` (Next 16 name). It refreshes the session, redirects signed-out `/dashboard` and `/admin` visitors to `/login`, and 404s signed-in non-operators at `/admin` (`ADMIN_EMAILS`); every page and action re-checks the user
- Dynamic pages call `connection()` before reading request-time data
- Server Actions live next to their route in `actions.ts` (for example `src/app/dashboard/actions.ts`), not in a shared `src/actions/` folder
- Route Handlers (`route.ts`) only for external callers: Twilio webhooks, Vercel Cron, Supabase auth confirm, plus the dashboard test chat `/dashboard/try-assistant` (AI SDK `useChat` needs a POST stream route; it re-checks the owner like an action)

## File Organization

- Pages and route-local pieces: `src/app/[route]/page.tsx`, `actions.ts`, plus kebab-case component files (`conversations.tsx`, `login-form.tsx`)
- Shared components: `src/components/` (kebab-case files); shadcn/ui primitives in `src/components/ui/`
- Server logic and integrations: `src/lib/` (`ai.ts`, `db.ts`, `twilio.ts`, `env.ts`, `salon.ts`, `summary.ts`)
- Supabase clients: `src/lib/supabase/server.ts`
- SQL migrations: `supabase/migrations/NNNN_name.sql`, numbered in order

## Naming

- Files: kebab-case
- Components and types: PascalCase
- Functions and variables: camelCase
- Constants: SCREAMING_SNAKE_CASE (`WEEK_MS`, `SALON_SELECT`)
- Zod schemas: PascalCase ending in `Schema` (`SalonSchema`, `ReplySchema`)

## Styling

- Tailwind CSS v4, CSS-first config (`@theme` in `src/app/globals.css`), no `tailwind.config.js`
- shadcn/ui components (Base UI primitives) from `src/components/ui/`; add new ones with the shadcn CLI
- Icons from `lucide-react`; toasts with `sonner`
- Light and dark themes via `next-themes` and the `.dark` class
- No inline styles

## Database (Supabase)

- Supabase Postgres; no ORM. Query with the Supabase JS client
- Schema changes are new numbered SQL files in `supabase/migrations/`, run by hand in the Supabase SQL Editor. Never edit an applied migration
- Every table has Row Level Security. Owners reach only their own salon's rows; column-level `grant update` limits what owners can change
- `createClient()` acts as the signed-in owner (RLS applies). `createAdminClient()` uses the secret key and is only for webhooks, cron, server-only tables, and operator `/admin` pages and actions, which must call `requireAdmin()` first. Never import it into client code
- Parse rows from the database with Zod before using them (`SalonRowSchema`, `SummaryRowSchema`)

## Data Fetching and Validation

- Server Components fetch directly with the Supabase server client
- Mutations go through Server Actions that validate `FormData` with Zod
- Every action re-checks the signed-in user (`requireOwnerSalon`); never trust a client-supplied salon or user id
- Env vars are read only through the Zod-validated getters in `src/lib/env.ts`
- Twilio webhooks must pass `isValidTwilioRequest` before any work; cron must check `CRON_SECRET`
- Claude calls use Zod structured output (`zodOutputFormat`) and fall back to a safe owner hand-off on any error

## Error Handling

- Wrap action and webhook bodies in try/catch
- Server Actions return `ActionState` (`{ ok, message }`); the UI shows the message
- Webhooks always return valid TwiML (200) to Twilio, except 403 for a bad signature
- Log with a bracketed tag prefix: `console.error("[sms] ...")`
- Never send raw error text or secrets to SMS clients

## Testing

The blueprint installs no test runner; testing is opt-in at the project level,
because the overlay can't know your stack. Adding unit testing is an explicit
setup task the AI can do through the normal workflow, either as a build-plan item
or with `/tests`. The setup should choose the stack-native runner, wire the
scripts or commands, add a small example test, and update the Commands section
of `AGENTS.md`.

When `AGENTS.md` declares a `Verify` command, treat it as the umbrella automated
gate. It combines only the checks this project actually has, in this order when
available: typecheck, tests, then build. The command does not enable an absent
test runner or replace focused evidence. It gives local work and optional CI one
exact command to run. `/ci` owns Verify and CI setup. `/tests` adds the real test
command to Verify when it already exists, but never creates CI only because
testing was configured.

**The opt-in switch is one signal: a `test` command in the Commands section of
`AGENTS.md`.** Declare one and **tests become a gate for logic-bearing steps**,
not an optional extra; leave it out and the loop verifies logic with the evidence
it already uses (run it, a screenshot, the build). Adding the runner is itself a
deliberate step, never a silent mid-step install. This is the single definition
of the switch; the skills and `ai-interaction.md` only point back here.

- **What to test (the scope rule):** pure logic where a wrong answer is possible -
  parsers, formatters, validators, id/slug builders, server actions. These have
  assertable inputs and outputs and real edge cases (empty, missing, malformed).
- **What not to test:** UI components and integration-level surfaces (render or
  export routes, anything driving a real browser or external service). Verify those
  with a screenshot and the build, not brittle unit tests.
- **The gate (when a runner is configured):** a build step that adds in-scope logic
  must ship a passing test in the same reviewable diff. The project's test command
  must be green before the step is approved, before any checkpoint commit, and
  before `/complete` merges. UI and integration-only steps are exempt and ride on
  screenshot plus build evidence.
- **When it's named:** the `/feature` spec's Testing section predicts the coverage,
  `/implement` writes the test with the step, and if a step surfaces logic the spec
  didn't foresee, add a focused test then.
- An empty suite should fail, not pass, so "no tests ran" never looks like "passed".
- Test files live next to source files (for example `feature.test.ts`).
- Run them via the project's test command (see Commands in `AGENTS.md`), not a
  hardcoded tool name.

**Current state: no test runner is configured** (no `test` script in
`package.json`), so there is no test gate yet. Verify logic with the build, lint,
and running the app. When added, the stack-native choice is Vitest, with
`vi.mock()` for Supabase, Twilio, and the Anthropic SDK, and
`vi.useFakeTimers()` for time-based logic such as the nightly summary.

## Browser Verification

For UI and integration behavior, prefer real browser evidence over reading the
code and assuming it works.

- Browser automation is separately opt-in through `/tests browser`. That setup
  reuses a compatible runner or prefers Playwright for supported projects, then
  documents the exact command as `Browser tests` in `AGENTS.md`.
- When `Browser tests` is declared, add focused coverage for stable behavioral
  done-whens when it is proportionate, and run the documented command during
  `/check`. Do not assume it proves visual fidelity, real authenticated-profile
  behavior, browser chrome, or another claim the test does not observe.
- If no Browser tests command is declared, do not add a runner silently in the
  middle of an unrelated feature. Use the available dev server, browser
  screenshots, build output, API output, or manual evidence instead.
- Browser tests are not part of the default Verify command or CI unless the user
  separately chooses that slower gate.
- Browser evidence is especially important for flows that click, type, submit,
  navigate, download files, render complex layouts, or depend on client-side
  state.

## Code Quality

- No commented-out code unless specified
- No unused imports or variables
- Keep functions under 50 lines when possible

## Comments

Write code that explains itself; comment only what the code cannot say.
Over-commenting is a common AI tell, so resist it.

- Comment the **why**, not the **what**. Delete any comment that restates the code.
- No banner/header blocks, section dividers, or step-by-step narration of obvious
  code. A file does not need a comment announcing each region.
- A comment earns its place only when it captures something the code can't: a
  non-obvious decision, a gotcha or workaround, why a value is what it is, or a
  link to a spec or issue.
- Prefer self-documenting names and small functions over explanatory comments.
- Keep doc comments minimal: a one-line purpose on an exported type or function is
  plenty; don't write JSDoc that just repeats the signature.
- When in doubt, leave the comment out.

## Writing

- No em dashes (U+2014) in generated content: docs, comments, commit messages,
  READMEs, specs. They read as AI-generated.
- Use a hyphen for `term - description` separators; rephrase prose with commas,
  parentheses, or a colon. Avoid en dashes and the ellipsis character too.
