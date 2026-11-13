-- Let owners pause AI text replies (feature 10). Missed-call texts still go out.
-- Run once in Supabase → SQL Editor, after 0003_support_tickets.sql,
-- and before deploying the app code that reads ai_paused.

alter table public.salons add column ai_paused boolean not null default false;

-- Owners may now also update ai_paused (the existing RLS policy limits them to their own salon).
grant update (ai_paused) on public.salons to authenticated;
