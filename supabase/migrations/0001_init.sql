-- Salon AI: salons, services and SMS message log.
-- Run once in Supabase → SQL Editor.

create table public.salons (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  address text not null default '',
  booking_url text not null default '',
  twilio_number text unique,
  owner_phone text,
  hours text[] not null default '{}',
  notes text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  salon_id uuid not null references public.salons (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  price text not null check (char_length(price) between 1 and 40),
  minutes int not null check (minutes between 5 and 600),
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  salon_id uuid not null references public.salons (id) on delete cascade,
  direction text not null check (direction in ('in', 'out', 'owner')),
  client_phone text not null,
  body text not null,
  needs_owner boolean not null default false,
  owner_note text,
  created_at timestamptz not null default now()
);

create index services_salon_idx on public.services (salon_id);
create index messages_salon_created_idx on public.messages (salon_id, created_at desc);

-- Row Level Security: owners see only their own salon. Webhooks use the secret key (bypasses RLS).
alter table public.salons enable row level security;
alter table public.services enable row level security;
alter table public.messages enable row level security;

create policy "owner reads own salon" on public.salons
  for select to authenticated using (owner_id = (select auth.uid()));

create policy "owner updates own salon" on public.salons
  for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

-- Owners may edit only these columns (not owner_id or twilio_number).
revoke update on public.salons from authenticated;
grant update (name, address, booking_url, owner_phone, hours, notes) on public.salons to authenticated;

create policy "owner manages own services" on public.services
  for all to authenticated
  using (salon_id in (select id from public.salons where owner_id = (select auth.uid())))
  with check (salon_id in (select id from public.salons where owner_id = (select auth.uid())));

create policy "owner reads own messages" on public.messages
  for select to authenticated
  using (salon_id in (select id from public.salons where owner_id = (select auth.uid())));
