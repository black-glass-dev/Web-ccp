create extension if not exists pgcrypto;

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text check (name is null or char_length(name) <= 80),
  category text not null check (category in ('idea', 'bug', 'experience', 'other')),
  rating smallint not null check (rating between 1 and 5),
  message text not null check (char_length(message) between 8 and 1200)
);

alter table public.feedback enable row level security;
revoke all on table public.feedback from anon, authenticated;
grant insert on table public.feedback to anon;

create policy "Anonymous visitors can submit feedback"
on public.feedback for insert to anon
with check (
  char_length(message) between 8 and 1200
  and rating between 1 and 5
  and category in ('idea', 'bug', 'experience', 'other')
  and (name is null or char_length(name) <= 80)
);
