create table if not exists public.deals (
  id bigint primary key,
  owner_id uuid not null,
  owner_name text not null,
  created_at timestamptz not null default now(),
  published_at timestamptz,
  scheduled_for timestamptz,
  publish_mode text not null default 'published',
  title text not null,
  merchant text not null,
  category text not null,
  city text not null,
  deal_mode text not null default 'online',
  store_address text not null default '',
  temperature integer not null default 180,
  discount integer not null default 0,
  comments integer not null default 0,
  current_price integer not null,
  original_price integer not null,
  sponsored boolean not null default false,
  sponsor_tier text not null default '',
  sponsor_label text not null default '',
  excerpt text not null,
  details text not null,
  moderation_status text not null default 'approved',
  highlights jsonb not null default '[]'::jsonb,
  tags jsonb not null default '[]'::jsonb
);

alter table public.deals
add column if not exists moderation_status text not null default 'approved';

alter table public.deals enable row level security;

drop policy if exists "Users can read their own deals" on public.deals;
drop policy if exists "Published deals are readable by everyone" on public.deals;
drop policy if exists "Users can insert their own deals" on public.deals;
drop policy if exists "Users can update their own deals" on public.deals;
drop policy if exists "Users can delete their own deals" on public.deals;

create policy "Published deals are readable by everyone"
on public.deals
for select
using (publish_mode = 'published' and moderation_status <> 'hidden');

create policy "Users can read their own deals"
on public.deals
for select
using (auth.uid() = owner_id);

create policy "Users can insert their own deals"
on public.deals
for insert
with check (auth.uid() = owner_id);

create policy "Users can update their own deals"
on public.deals
for update
using (auth.uid() = owner_id);

create policy "Users can delete their own deals"
on public.deals
for delete
using (auth.uid() = owner_id);
