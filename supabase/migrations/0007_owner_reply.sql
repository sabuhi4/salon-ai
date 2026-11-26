-- Owner replies from the inbox (feature 15).
-- Run once in Supabase → SQL Editor, after 0006_review_and_kind.sql,
-- and before deploying the app code that writes owner_reply / ai_off_clients.

-- The owner's own texts to a client.
alter table public.messages drop constraint messages_kind_check;
alter table public.messages
  add constraint messages_kind_check check (kind in ('chat', 'review_ask', 'win_back', 'owner_reply'));

-- A row means the owner is handling this client: the AI does not answer them until it is deleted.
create table public.ai_off_clients (
  salon_id uuid not null references public.salons (id) on delete cascade,
  client_phone text not null check (client_phone ~ '^\+[1-9][0-9]{6,14}$'),
  created_at timestamptz not null default now(),
  primary key (salon_id, client_phone)
);

alter table public.ai_off_clients enable row level security;

create policy "owner manages own ai_off_clients" on public.ai_off_clients
  for all to authenticated
  using (salon_id in (select id from public.salons where owner_id = (select auth.uid())))
  with check (salon_id in (select id from public.salons where owner_id = (select auth.uid())));
