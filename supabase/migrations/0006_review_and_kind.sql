-- Review request text (feature 13) and win-back text (feature 14).
-- Run once in Supabase → SQL Editor, after 0005_missed_call_text.sql,
-- and before deploying the app code that reads review_url / kind.

-- Owner's review link (e.g. Google). Empty = the "Ask for a review" button is off.
alter table public.salons
  add column review_url text not null default ''
  check (char_length(review_url) <= 300 and (review_url = '' or review_url ~ '^https://'));

-- Owners may update it (the existing RLS policy limits them to their own salon).
grant update (review_url) on public.salons to authenticated;

-- What kind of outbound text a row is. Set only by the server (inserts are server-only).
alter table public.messages
  add column kind text not null default 'chat'
  check (kind in ('chat', 'review_ask', 'win_back'));
