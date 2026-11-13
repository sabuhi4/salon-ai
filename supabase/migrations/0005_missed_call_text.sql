-- Owners write their own missed-call text (feature 11).
-- Run once in Supabase → SQL Editor, after 0004_ai_paused.sql,
-- and before deploying the app code that reads missed_call_text / missed_call.

-- Empty text = the app's default missed-call text. The app always adds "Reply STOP to opt out."
alter table public.salons
  add column missed_call_text text not null default ''
  check (char_length(missed_call_text) <= 300);

-- Owners may update it (the existing RLS policy limits them to their own salon).
grant update (missed_call_text) on public.salons to authenticated;

-- The nightly summary counts missed calls by this flag, not by the text (set only by the voice webhook).
alter table public.messages add column missed_call boolean not null default false;

-- Earlier missed-call rows used the fixed default text.
update public.messages
  set missed_call = true
  where direction = 'out' and body like 'Hi! Sorry we missed your call%';
