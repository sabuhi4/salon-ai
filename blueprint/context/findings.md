# Findings

> **Generated file.** The findings ledger: review findings raised by `/audit`
> against the work in progress, each with a durable ID, severity (P0-P3), and
> status. `/implement` marks repaired findings `fixed`, a later `/audit` pass
> moves them to `closed`, and `/complete` refuses to land while any P0 or P1
> finding is `open` or `fixed`, then archives resolved findings with the work
> and resets this file.

### F-04 [P3] open - Proxy standard still describes only the signed-out /dashboard redirect

**File:** blueprint/context/coding-standards.md:17
**Found:** 2026-11-04 by /audit independent current (scope: current; lens: quality)
**Why it matters:** The standard says `src/proxy.ts` "only refreshes the session and redirects signed-out `/dashboard` visitors". It now also redirects signed-out `/admin` visitors and rewrites signed-in non-operators at `/admin` to a 404 using the `ADMIN_EMAILS` allow-list. A later change that trusts the written rule could drop or duplicate the admin gate.
**Suggested fix:** Reword to "refreshes the session, redirects signed-out `/dashboard` and `/admin` visitors, and 404s signed-in non-operators at `/admin`; every page and action re-checks the user". No current requirement is lost.
**Resolution:**

### F-05 [P3] unverified - Admin 404 rewrite drops the cache headers set with refreshed session cookies

**File:** src/proxy.ts:39-41
**Found:** 2026-11-04 by /audit independent current (scope: current; lens: security)
**Why it matters:** When `getClaims()` refreshes the session, `setAll` puts the new cookies and the `@supabase/ssr` cache headers on `response`. The 404 rewrite copies only `response.cookies` to the new response, not `response.headers`, so a Set-Cookie can go out without the no-store headers meant to stop shared caching. Impact is unverified: Next not-found responses and Vercel's handling of Set-Cookie responses probably already prevent caching; no runtime headers were inspected.
**Suggested fix:** Also copy the Supabase cache headers (for example, `response.headers.forEach((value, key) => { if (key.toLowerCase() !== "set-cookie" && key.toLowerCase().startsWith("cache")) notFound.headers.set(key, value); })`), or confirm from a deployed response that 404s already carry `no-store`. No current requirement is lost.
**Resolution:**
