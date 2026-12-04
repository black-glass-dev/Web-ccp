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
