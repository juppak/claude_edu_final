-- The diary day runs from 04:00 to 04:00 in Korea, so an entry written after
-- midnight still belongs to the day that just ended.
create function public.current_diary_date()
returns date
language sql
stable
security invoker
set search_path = ''
as $$
  select ((now() at time zone 'Asia/Seoul') - interval '4 hours')::date;
$$;

revoke execute on function public.current_diary_date() from public, anon;
grant execute on function public.current_diary_date() to authenticated;

-- When the user agreed to send diaries to the AI service. Null means no consent,
-- which is also where every existing user starts.
alter table public.profiles add column ai_consent_at timestamptz;
grant update (ai_consent_at) on public.profiles to authenticated;

-- Sign-up passes the optional consent as user metadata. It is only copied into
-- the user's own profile and never used to authorize anything.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, ai_consent_at)
  values (
    new.id,
    new.email,
    case when new.raw_user_meta_data ->> 'ai_consent' = 'true' then now() end
  );
  return new;
end;
$$;

-- One diary per user and day. The primary key also serves lookups by user and
-- date range.
create table public.diaries (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  entry_date date not null,
  content text not null check (content ~ '\S' and char_length(content) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, entry_date)
);

alter table public.diaries enable row level security;
revoke all on public.diaries from anon, authenticated;
grant select on public.diaries to authenticated;
grant insert (entry_date, content) on public.diaries to authenticated;
grant update (entry_date, content) on public.diaries to authenticated;

create policy "Users can read their own diaries"
  on public.diaries for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Past days cannot be filled in or changed, and future days cannot be written.
create policy "Users can write today's diary"
  on public.diaries for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and entry_date = (select public.current_diary_date())
  );

create policy "Users can edit today's diary"
  on public.diaries for update
  to authenticated
  using (
    (select auth.uid()) = user_id
    and entry_date = (select public.current_diary_date())
  )
  with check (
    (select auth.uid()) = user_id
    and entry_date = (select public.current_diary_date())
  );

create trigger diaries_set_updated_at
  before update on public.diaries
  for each row execute function public.set_updated_at();

-- The stored result of looking back on one finished week. A row exists once
-- somebody started making it: tone is set when the text is done, and has_picture
-- when the picture is stored. claimed_at marks the request that is working on it,
-- so opening the page twice never makes two results.
create table public.week_reviews (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  week_start date not null check (extract(isodow from week_start) = 1),
  tone text check (tone in ('ordinary', 'tired', 'crisis')),
  title text,
  summary text,
  moments jsonb,
  scene text,
  has_picture boolean not null default false,
  failure text check (failure in ('quota', 'failed')),
  claimed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, week_start)
);

alter table public.week_reviews enable row level security;
revoke all on public.week_reviews from anon, authenticated;
grant select on public.week_reviews to authenticated;
grant insert (week_start, claimed_at) on public.week_reviews to authenticated;
grant update (tone, title, summary, moments, scene, has_picture, failure, claimed_at)
  on public.week_reviews to authenticated;

create policy "Users can read their own week reviews"
  on public.week_reviews for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can start reviews of their finished weeks"
  on public.week_reviews for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and week_start + 7 <= (select public.current_diary_date())
  );

create policy "Users can update their own week reviews"
  on public.week_reviews for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create trigger week_reviews_set_updated_at
  before update on public.week_reviews
  for each row execute function public.set_updated_at();

-- Week pictures live in a private bucket, one folder per user.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('week-pictures', 'week-pictures', false, 5242880, array['image/jpeg']);

create policy "Users can read their own week pictures"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'week-pictures'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can upload their own week pictures"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'week-pictures'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- A retry after an interrupted request replaces the picture it left behind.
create policy "Users can replace their own week pictures"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'week-pictures'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'week-pictures'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
