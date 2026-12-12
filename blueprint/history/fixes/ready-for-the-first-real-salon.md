# Fix: Ready for the first real salon

**Type:** Fix
**Status:** verified
**Branch:** fix/ready-for-the-first-real-salon

## The problem

Found while testing the live app on 2026-12-11 (approved by the user in chat, items 1-5):

1. The AI answers each text alone, so "how long does it take?" after a price question gets "which service?".
2. `sendSms` always sends from `TWILIO_PHONE_NUMBER`, so a second salon's clients would reply to the first salon.
3. When the missed-call text fails, the app logs it as sent and tells the caller a text was sent.
4. A client text "YES" or "CANCEL" gets no answer and the owner does not see it.
5. The AI does not know today's date or the time.

## The fix

1. `generateReply` gets the client's texts from the last 14 days (newest 20) as chat turns. The Try page sends its chat too.
2. `sendSms` takes `from`; every caller passes the salon's own `twilio_number`. No number means no send. `TWILIO_PHONE_NUMBER` is no longer read by the app.
3. The missed-call row is saved first. When the send fails at once, or Twilio reports `failed` / `undelivered` later
   (new signed route `/api/twilio/status`), that row becomes a "Needs you: call them back" alert and the owner gets a text.
   The caller hears "please call again later" when the send fails at once. Failed texts do not count as texted back.
4. CANCEL: saved as "Needs you" with an owner alert, no reply (Twilio opts the client out, so the owner must call).
   YES: answered by the AI with the chat context, and always shown to the owner. YES after an opt-out stays an opt-in only.
5. The system prompt has the current Boston date and time.

No migration and no new dependency.

## Build steps

- [x] 1. All five changes. **Done when:** lint, TypeScript and build pass, and signed webhook requests on localhost show each behavior.

## Verify

Temporary second salon with a fake number and no owner phone, signed webhook requests, then delete it.

## Check results (2026-12-11, localhost, temporary second salon, signed requests)

- Memory: "And how long does it take?" after a price question gives the full color time.
- Own number: Twilio's error names the second salon's number as the sender.
- Failed text: at-once failure and a late `undelivered` report both become one "Needs you" alert; bad signature gives 403.
- YES: answered and shown to the owner. CANCEL: shown to the owner. YES after CANCEL: opt-in only.
- Time: the first try was wrong after closing time, so the reply schema now compares the times first (`timeCheck`);
  then 12 of 12 today/now answers were right with three sets of hours.
- Lint, TypeScript and build pass. Test salon deleted.
- Live since 2026-12-11; same checks passed on the live site, inbox alert seen at phone and desktop width.
- Not proven: a delivered text to a real phone (Twilio trial).
