# Feature: Smart review request

**From build-plan:** feature 16
**Build attempt:** 1
**Branch:** feature/smart-review-request

## Goal

The "Ask for a review" button (feature 13) becomes "Ask how it went". The client gets "How was your
visit?". Their first reply within 3 days is sorted by Claude: happy → an automatic text with the
review link; unhappy → a sorry text, "Needs you" and an owner alert; unclear → the normal AI reply.
Bad reviews stay private, good ones go to Google. Idea from Kompot's salon workflow.

Decision (Sabuhi 2026-11-26): owner-triggered, because Salon AI has no visit/booking data.

## In scope

- Migration 0008: `messages.kind` adds `visit_check`.
- Button "Ask how it went" (same rules as 13: needs review link, not opted out, once per 90 days,
  counting old `review_ask` rows too). Text: "Hi from {salon}! Thanks for your visit. How did it go?
  Just reply to this text. Reply STOP to opt out."
- SMS webhook: after the pause / owner-handling check, if the client's latest outbound text is a
  `visit_check` from the last 3 days and they have not replied since, classify the reply
  (`happy` | `unhappy` | `unclear`) with Claude.
  - happy → "So glad you enjoyed it! A quick review helps {salon} a lot: {review link}" (`kind review_ask`)
  - unhappy → "We're sorry to hear that. The owner of {salon} will text you soon to make it right."
    (`needs_owner`, owner alert "Unhappy after visit: …")
  - unclear or classifier error → normal AI flow.
- Bubble labels: "How-was-it ask"; the link reply stays "Review ask".

## Out of scope

Automatic sending after visits (no booking data), review tracking, item 17+.

## Build loop

`workflow.stepReview: feature`; no checkpoint commits.

## Build steps

1. [x] Migration 0008. Done when: runs in Supabase SQL Editor.
2. [x] `outreach.ts` texts + `pendingVisitCheck`; `ai.ts` `classifyVisitReply`; `db.ts` `getClientRows`;
   webhook branch. Done when: build + lint pass.
3. [x] Button + labels; action sends `visit_check`. Done when: build + lint pass; local check.

## Data / contracts

`messages.kind` in (`chat`, `review_ask`, `win_back`, `owner_reply`, `visit_check`). Classifier input
is untrusted client text; output schema `{ mood: "happy" | "unhappy" | "unclear" }`.

## Testing

No test command. Gate: lint, build, local browser check; live SMS not testable before A2P.

## Check results (2026-11-26, localhost, Demo Salon, signed webhook requests)

- Migration 0008 applied (SQL Editor); a `visit_check` insert works.
- Happy ("It was great, I love my new haircut!") → review link text.
- Unhappy ("The color came out wrong…") → sorry text, needs owner (owner phone blanked during the test, then restored).
- Unclear ("Do you have anything Saturday?") → normal AI reply.
- lint, tsc, build pass. Test rows deleted. Not proven: live SMS (A2P), button in the browser.
