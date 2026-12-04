alter table public.app_comments
  drop constraint if exists valid_review_or_reply;

alter table public.app_comments
  add constraint valid_review_or_reply check (
    (parent_id is null and rating is not null and rating between 1 and 5)
    or (parent_id is not null and rating is null)
  );

drop policy if exists "Visitors can post reviews and replies" on public.app_comments;

create policy "Visitors can post reviews and replies"
on public.app_comments for insert to anon
with check (
  is_hidden = false
  and char_length(display_name) between 2 and 40
  and char_length(body) between 3 and 800
  and (
    (parent_id is null and rating is not null and rating between 1 and 5)
    or (parent_id is not null and rating is null)
  )
);
