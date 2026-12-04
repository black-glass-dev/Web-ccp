create table if not exists public.app_comments (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.app_comments(id) on delete cascade,
  author_key uuid not null,
  display_name text not null check (char_length(display_name) between 2 and 40),
  body text not null check (char_length(body) between 3 and 800),
  rating smallint,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  constraint valid_review_or_reply check (
    (parent_id is null and rating between 1 and 5)
    or (parent_id is not null and rating is null)
  )
);

create index if not exists app_comments_parent_created_idx
  on public.app_comments (parent_id, created_at desc);

alter table public.app_comments enable row level security;
revoke all on table public.app_comments from anon, authenticated;
grant select (id, parent_id, display_name, body, rating, created_at) on public.app_comments to anon;
grant insert (parent_id, author_key, display_name, body, rating) on public.app_comments to anon;

create policy "Public can read visible reviews and replies"
on public.app_comments for select to anon
using (is_hidden = false);

create policy "Visitors can post reviews and replies"
on public.app_comments for insert to anon
with check (
  is_hidden = false
  and char_length(display_name) between 2 and 40
  and char_length(body) between 3 and 800
  and (
    (parent_id is null and rating between 1 and 5)
    or (parent_id is not null and rating is null)
  )
);

create or replace function public.guard_app_comment()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  recent_posts integer;
begin
  if new.parent_id is not null and not exists (
    select 1 from public.app_comments c
    where c.id = new.parent_id and c.parent_id is null and c.is_hidden = false
  ) then
    raise exception 'Replies must belong to a visible top-level review.';
  end if;

  select count(*) into recent_posts
  from public.app_comments c
  where c.author_key = new.author_key
    and c.created_at > now() - interval '10 minutes';

  if recent_posts >= 4 then
    raise exception 'Please wait before posting again.';
  end if;

  return new;
end;
$$;
revoke all on function public.guard_app_comment() from public, anon, authenticated;

drop trigger if exists guard_app_comment_before_insert on public.app_comments;
create trigger guard_app_comment_before_insert
before insert on public.app_comments
for each row execute function public.guard_app_comment();

create table if not exists public.app_comment_reactions (
  comment_id uuid not null references public.app_comments(id) on delete cascade,
  voter_key uuid not null,
  emoji text not null check (emoji in ('❤️', '👏', '🔥', '🎬')),
  created_at timestamptz not null default now(),
  primary key (comment_id, voter_key, emoji)
);

alter table public.app_comment_reactions enable row level security;
revoke all on table public.app_comment_reactions from anon, authenticated;
grant select (comment_id, voter_key, emoji) on public.app_comment_reactions to anon;
grant insert (comment_id, voter_key, emoji) on public.app_comment_reactions to anon;

create policy "Public can see emoji reactions"
on public.app_comment_reactions for select to anon
using (true);

create policy "Visitors can react once per emoji per review"
on public.app_comment_reactions for insert to anon
with check (emoji in ('❤️', '👏', '🔥', '🎬'));

create table if not exists public.app_comment_reports (
  id uuid primary key default gen_random_uuid(),
  comment_id uuid not null references public.app_comments(id) on delete cascade,
  reporter_key uuid not null,
  reason text not null check (reason in ('spam', 'abuse', 'other')),
  created_at timestamptz not null default now(),
  unique (comment_id, reporter_key)
);

alter table public.app_comment_reports enable row level security;
revoke all on table public.app_comment_reports from anon, authenticated;
grant insert (comment_id, reporter_key, reason) on public.app_comment_reports to anon;

create policy "Visitors can flag a review for moderation"
on public.app_comment_reports for insert to anon
with check (reason in ('spam', 'abuse', 'other'));
