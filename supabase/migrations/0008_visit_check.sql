-- Smart review request (feature 16): the "How was your visit?" text.
-- Run once in Supabase → SQL Editor, after 0007_owner_reply.sql,
-- and before deploying the app code that writes visit_check.

alter table public.messages drop constraint messages_kind_check;
alter table public.messages
  add constraint messages_kind_check
  check (kind in ('chat', 'review_ask', 'win_back', 'owner_reply', 'visit_check'));
