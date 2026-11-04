-- Support tickets from the public /support form. Run once in Supabase → SQL Editor.
-- Only the server (secret key) reads or writes them, so RLS is on with no policies.

create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  contact text not null check (char_length(contact) between 3 and 200),
  topic text not null check (topic in ('help', 'stop', 'data', 'owner', 'other')),
  message text not null check (char_length(message) between 1 and 2000),
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now()
);

create index support_tickets_created_idx on public.support_tickets (created_at desc);

alter table public.support_tickets enable row level security;
