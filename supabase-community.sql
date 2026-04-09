create table if not exists public.community_comments (
  id bigint primary key,
  deal_id bigint not null,
  user_id uuid not null,
  user_name text not null,
  parent_comment_id bigint,
  body text not null,
  moderation_status text not null default 'approved',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.community_comments
add column if not exists parent_comment_id bigint;

alter table public.community_comments
add column if not exists updated_at timestamptz not null default now();

alter table public.community_comments
add column if not exists moderation_status text not null default 'approved';

create index if not exists community_comments_deal_id_idx
on public.community_comments (deal_id, created_at desc);

alter table public.community_comments enable row level security;

drop policy if exists "Community comments are readable by everyone" on public.community_comments;
create policy "Community comments are readable by everyone"
on public.community_comments
for select
using (true);

drop policy if exists "Authenticated users can insert comments" on public.community_comments;
create policy "Authenticated users can insert comments"
on public.community_comments
for insert
with check (auth.uid() = user_id);

drop policy if exists "Users can update their own comments" on public.community_comments;
create policy "Users can update their own comments"
on public.community_comments
for update
using (auth.uid() = user_id);

drop policy if exists "Users can delete their own comments" on public.community_comments;
create policy "Users can delete their own comments"
on public.community_comments
for delete
using (auth.uid() = user_id);

create table if not exists public.community_votes (
  deal_id bigint not null,
  user_id uuid not null,
  user_name text not null,
  direction text not null check (direction in ('up', 'down')),
  created_at timestamptz not null default now(),
  primary key (deal_id, user_id)
);

create index if not exists community_votes_deal_id_idx
on public.community_votes (deal_id);

alter table public.community_votes enable row level security;

drop policy if exists "Community votes are readable by everyone" on public.community_votes;
create policy "Community votes are readable by everyone"
on public.community_votes
for select
using (true);

drop policy if exists "Authenticated users can insert their own votes" on public.community_votes;
create policy "Authenticated users can insert their own votes"
on public.community_votes
for insert
with check (auth.uid() = user_id);

drop policy if exists "Users can update their own votes" on public.community_votes;
create policy "Users can update their own votes"
on public.community_votes
for update
using (auth.uid() = user_id);

drop policy if exists "Users can delete their own votes" on public.community_votes;
create policy "Users can delete their own votes"
on public.community_votes
for delete
using (auth.uid() = user_id);
