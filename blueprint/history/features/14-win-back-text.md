# Feature: Win-back text

**From build-plan:** feature 14
**Build attempt:** 1
**Branch:** feature/review-request-text (built with feature 13)
**Status:** verified

## Goal

The dashboard lists clients whose last text is 6+ weeks old (within 12 months).
The owner taps "Send come-back text" per client; the client gets one text with the
booking link and the STOP line.

## Rules

- Owner-triggered, one client at a time; at most once per client per 90 days.
- Skips opted-out clients (last keyword STOP-type) and the daily-summary thread.
- The server action `sendWinBack` checks every rule again before sending.
- Logged as `messages.kind = win_back` (migration 0006, shared with feature 13).
- Replies go to the normal AI flow.

Full spec, files and checks: `13-review-request-text.md` ("Build note").
