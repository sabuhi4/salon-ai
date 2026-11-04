-- Let owners mark "Needs you" messages as done.
-- Run once in Supabase → SQL Editor, after 0001_init.sql.

alter table public.messages add column resolved_at timestamptz;

create policy "owner resolves own messages" on public.messages
  for update to authenticated
  using (salon_id in (select id from public.salons where owner_id = (select auth.uid())))
  with check (salon_id in (select id from public.salons where owner_id = (select auth.uid())));

-- Owners may change only resolved_at, never the message text or direction.
revoke update on public.messages from authenticated;
grant update (resolved_at) on public.messages to authenticated;
