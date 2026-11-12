# Fix: Proxy admin gate standard and cache headers

**Type:** Fix
**Status:** verified
**Branch:** fix/proxy-admin-gate-standard-and-cache-headers
**Fixes:** F-04, F-05

## The problem

- **F-04:** `blueprint/context/coding-standards.md:17` says `src/proxy.ts` only
  refreshes the session and redirects signed-out `/dashboard` visitors. The proxy
  now also redirects signed-out `/admin` visitors and rewrites signed-in
  non-operators at `/admin` to a 404 using `ADMIN_EMAILS`.
- **F-05:** In `src/proxy.ts`, when `getClaims()` refreshes the session, `setAll`
  puts new cookies and the Supabase cache headers (for example `Cache-Control`)
  on `response`. The `/admin` 404 rewrite copies only the cookies, so a
  `Set-Cookie` can go out without the no-store headers.

## The fix

- **F-04:** Reword the standard to: "refreshes the session, redirects signed-out
  `/dashboard` and `/admin` visitors to `/login`, and 404s signed-in
  non-operators at `/admin`; every page and action re-checks the user".
- **F-05:** In `setAll`, keep the Supabase `headers` object in a local variable.
  Apply those same headers to the 404 rewrite response, next to the cookies.
  Do not copy all of `response.headers`: it holds Next internal headers such as
  `x-middleware-next`, which would break the rewrite.
- Must not change the redirect, the admin allow-list check, the matcher, or the
  normal `response` path.

## Build steps

- [x] 1. Update the standard line and pass the Supabase headers to the 404 rewrite.
  **Done when:** the standard names both gates; `src/proxy.ts` applies the saved
  Supabase headers to the 404 response; `npm run lint` and `npm run build` pass.

## Verify

- Read `blueprint/context/coding-standards.md:17` and check it matches the proxy.
- Code check: in `src/proxy.ts`, the 404 branch sets the same headers `setAll`
  received. A runtime check needs an expired-token session hitting `/admin` as a
  non-operator, which is hard to force locally, so the code read is the main proof.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":2004,"specSha256":"e971a98403321c4979dbf2d577238c7c1aed7edf8721e3fa04b4468c93af0d7b","branch":"refs/heads/fix/proxy-admin-gate-standard-and-cache-headers","head":"1df234fee59700c5544425b4be9b572aef790ca1","baseRef":"refs/heads/master","baseCommit":"ab8fce0e4e4ed3fc1b74f88e3c6c54aef2f422d4","sourceTree":"ebf98023a8e6713f4d6f5562818ee9e2a997726e","landing":"local-merge","absentOptional":[]} -->

## Findings

### proxy-admin-gate-standard-and-cache-headers/F-04 [P3] closed - Proxy standard still describes only the signed-out /dashboard redirect

**File:** blueprint/context/coding-standards.md:17
**Found:** 2026-11-04 by /audit independent current (scope: current; lens: quality)
**Why it matters:** The standard says `src/proxy.ts` "only refreshes the session and redirects signed-out `/dashboard` visitors". It now also redirects signed-out `/admin` visitors and rewrites signed-in non-operators at `/admin` to a 404 using the `ADMIN_EMAILS` allow-list. A later change that trusts the written rule could drop or duplicate the admin gate.
**Suggested fix:** Reword to "refreshes the session, redirects signed-out `/dashboard` and `/admin` visitors, and 404s signed-in non-operators at `/admin`; every page and action re-checks the user". No current requirement is lost.
**Resolution:** 2026-11-11 fixed by fix/proxy-admin-gate-standard-and-cache-headers: the standard now names the /dashboard and /admin redirects and the /admin 404 gate. 2026-11-12 closed by /audit independent current (fresh subagent): coding-standards.md:17 matches src/proxy.ts:32-45 (both redirects, the ADMIN_EMAILS 404); no new defect.

### proxy-admin-gate-standard-and-cache-headers/F-05 [P3] closed - Admin 404 rewrite drops the cache headers set with refreshed session cookies

**File:** src/proxy.ts:39-41
**Found:** 2026-11-04 by /audit independent current (scope: current; lens: security)
**Why it matters:** When `getClaims()` refreshes the session, `setAll` puts the new cookies and the `@supabase/ssr` cache headers on `response`. The 404 rewrite copies only `response.cookies` to the new response, not `response.headers`, so a Set-Cookie can go out without the no-store headers meant to stop shared caching. Impact is unverified: Next not-found responses and Vercel's handling of Set-Cookie responses probably already prevent caching; no runtime headers were inspected.
**Suggested fix:** Also copy the Supabase cache headers (for example, `response.headers.forEach((value, key) => { if (key.toLowerCase() !== "set-cookie" && key.toLowerCase().startsWith("cache")) notFound.headers.set(key, value); })`), or confirm from a deployed response that 404s already carry `no-store`. No current requirement is lost.
**Resolution:** 2026-11-11 fixed by fix/proxy-admin-gate-standard-and-cache-headers: `setAll` saves the Supabase headers and the /admin 404 rewrite now sets them next to the cookies (not all of response.headers, which holds Next internals). 2026-11-12 closed by /audit independent current (fresh subagent): src/proxy.ts:23 saves the exact `headers` object setAll receives and :43 applies it to the 404 rewrite; redirect, allow-list check, matcher and normal path are unchanged; lint and build pass; no new defect.

## Independent review

**Status:** passed
**Target commit:** 1df234fee59700c5544425b4be9b572aef790ca1
**Base commit:** ab8fce0e4e4ed3fc1b74f88e3c6c54aef2f422d4
**Base ref:** master
**Spec hash:** e971a98403321c4979dbf2d577238c7c1aed7edf8721e3fa04b4468c93af0d7b
**Prepared by:** claude
**Builder model:** claude-opus-5-5
**Requested reviewer:** claude
**Requested model:** claude-opus-5-5
**Requested execution:** automatic
**Requested at:** 2026-11-12T01:49:12Z
**Workflow:** regular
**Check required:** no
**Reviewer adapter:** claude
**Reviewer model:** claude-opus-5-5
**Reviewer context:** fresh subagent
**Actual execution:** automatic
**Reviewed at:** 2026-11-12T01:50:11Z
**Scope:** current
**Lenses:** quality, security, performance, tests
**Verdict:** passed
**Check result:** not-required

### Handoff

Review the active spec and the complete `ab8fce0e4e4ed3fc1b74f88e3c6c54aef2f422d4..1df234fee59700c5544425b4be9b572aef790ca1` delta in a fresh
session or isolated subagent without the builder conversation. Run all Audit lenses from scratch.
Run Check when required above. Do not edit product code, accept findings, or
reuse the existing findings as the review scope.

### Commands

- `git rev-parse HEAD`, `git merge-base master HEAD`, `git status --porcelain=v1 --untracked-files=all`, `shasum -a 256 blueprint/context/current-feature.md`: pass (target, base, spec hash match; only review.md dirty)
- `npm run lint`: pass
- `npm run build`: pass (includes TypeScript check)
- Test command: unavailable (none configured)

### Evidence

- Delta covers src/proxy.ts (+5), blueprint/context/coding-standards.md (1 line), current-feature.md, findings.md.
- src/proxy.ts:14,23 keeps the exact `headers` object passed to `setAll`; :43 applies only those headers to the /admin 404 rewrite, avoiding Next internals such as x-middleware-next.
- node_modules/@supabase/ssr/dist/module/cookies.js:318-324 confirms cache headers arrive only on the first setAll call, matching the spec's assumption.
- Redirect (:32-34), allow-list check (:39), matcher (:49-51) and normal `response` path (:46) are unchanged versus base.
- coding-standards.md:17 now matches the proxy behavior.
- Security: no new input trust, secret, or authorization surface; performance: no added work beyond iterating a small header map.

### Findings

- F-04 [P3] closed
- F-05 [P3] closed
- No new findings

### Remaining risk

- No test command is configured, so no automated test covers the proxy branches.
- Runtime headers on the /admin 404 after a token refresh were not observed (hard to force locally; Check not required); proof is by code read.
- If `setAll` were ever called twice in one request, both the normal response and the 404 would carry only the second call's (empty) headers; this matches the Supabase-documented pattern and the base behavior, not introduced here.
