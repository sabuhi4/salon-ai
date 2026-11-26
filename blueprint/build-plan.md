# Build Plan

List the features that make up your project, high level and in rough build order.
Keep each item to one line; the details come later in `/feature`.

Plain bullets are fine. When both planning docs are ready, run `/overview`.
It adds tracking numbers and checkboxes to your feature list before generating
the project overview.

Run `/feature` to spec the next unchecked item, or `/feature 2` to pick one.
Keep completed items checked and append new features as the project grows.
Do not renumber completed features; their archived specs refer to those IDs.

Scaffolding the app and prototyping its look are pre-build steps, not features.
Start with your first real slice of functionality.

## Your features

Shipped features are checked (from git history and the code). New items are unchecked.

- [x] 1. **Missed-call text-back and AI SMS replies** - Twilio voice and SMS webhooks, Claude replies from salon data, owner hand-off alert
- [x] 2. **Owner dashboard with Supabase auth** - login, salon info, hours, notes, services, message log
- [x] 3. **Nightly owner summary** - Vercel Cron sends each owner a daily SMS summary
- [x] 4. **Conversations and public pages** - conversation view, mark-as-done, privacy, terms, support tickets
- [x] 5. **shadcn/ui restyle** - dashboard, login, and public pages on shadcn/ui
- [x] 6. **Forgot and reset password** - email reset flow via Supabase Auth
- [x] 7. **Admin for many salons** - operator area to add and manage salons and see support tickets
- [x] 8. **Navigation panel** - shared navigation between app pages
- [x] 9. **Public landing page** - `/` for salon owners: what Salon AI does, demo video, price, Instagram contact
- [x] 10. **Pause AI switch** - owner turns AI text replies off and on from the dashboard
- [x] 11. **Edit the missed-call text** - owner writes their own missed-call text on the dashboard; the app always adds the STOP line
- [x] 12. **Calls saved stats** - dashboard card for this month: missed calls texted back and clients who replied (vs last month)
- [x] 13. **Review request text** - owner taps "Ask for a review" in a conversation; the client gets one text with the salon's review link
- [x] 14. **Win-back text** - dashboard list of clients not heard from in 6+ weeks; owner sends each one a come-back text

Ideas 15–19 come from Kompot's user guide (kompotai/docs, read 2026-11-25), adapted for Salon AI.

- [x] 15. **Owner replies from the inbox** - owner types a reply to a client in a conversation; AI stays quiet for that client until the owner hands it back
- [x] 16. **Smart review request** - owner taps "Ask how it went" (no visit data, so not automatic); ask "how was it?"; a happy answer gets the review link, an unhappy one alerts the owner (builds on 13)
- [ ] 17. **Rebook reminder** - 18 days after a visit, if the client has not booked again, one text with the booking link (marketing: only clients who agreed)
- [ ] 18. **Automatic win-back with codes** - reminder at 6 weeks, $10 code at 10 weeks, $20 code at 20 weeks; stops when the client comes back (builds on 14)
- [ ] 19. **Skip robocalls** - no missed-call text for spam or robocall numbers (Twilio caller lookup), so texts and money are not wasted
