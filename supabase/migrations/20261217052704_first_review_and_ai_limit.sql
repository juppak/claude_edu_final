-- The diary day a user signed up on, with the same 04:00 boundary as
-- current_diary_date(). Users cannot change created_at.
create function public.sign_up_diary_date()
returns date
language sql
stable
security invoker
set search_path = ''
as $$
  select ((created_at at time zone 'Asia/Seoul') - interval '4 hours')::date
  from public.profiles
  where id = (select auth.uid());
$$;

revoke execute on function public.sign_up_diary_date() from public, anon;
grant execute on function public.sign_up_diary_date() to authenticated;

-- On the sign-up day a user may also write the two days before it, so the first
-- look back does not have to wait for three days of diaries.
create function public.is_writable_diary_date(entry_date date)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select entry_date = public.current_diary_date()
    or (
      public.sign_up_diary_date() = public.current_diary_date()
      and entry_date between public.current_diary_date() - 2 and public.current_diary_date()
    );
$$;

revoke execute on function public.is_writable_diary_date(date) from public, anon;
grant execute on function public.is_writable_diary_date(date) to authenticated;

alter policy "Users can write today's diary" on public.diaries
  with check ((select auth.uid()) = user_id and public.is_writable_diary_date(entry_date));

alter policy "Users can edit today's diary" on public.diaries
  using ((select auth.uid()) = user_id and public.is_writable_diary_date(entry_date))
  with check ((select auth.uid()) = user_id and public.is_writable_diary_date(entry_date));

-- The first look back covers the sign-up day and the two days before it. It may
-- start on any weekday, and on the same Monday as a regular week.
alter table public.week_reviews add column is_first boolean not null default false;
alter table public.week_reviews drop constraint week_reviews_pkey;
alter table public.week_reviews add primary key (user_id, week_start, is_first);
alter table public.week_reviews drop constraint week_reviews_week_start_check;
alter table public.week_reviews add constraint week_reviews_week_start_check
  check (is_first or extract(isodow from week_start) = 1);
grant insert (is_first) on public.week_reviews to authenticated;

alter policy "Users can start reviews of their finished weeks" on public.week_reviews
  with check (
    (select auth.uid()) = user_id
    and case
      when is_first then week_start = (select public.sign_up_diary_date()) - 2
      else week_start + 7 <= (select public.current_diary_date())
    end
  );

-- Everyone shares one daily free AI allowance, so each user gets a few attempts
-- a day. The server asks the AI only after it claims a review, and every claim is
-- counted here, where users can neither read nor change the count.
create schema private;
revoke all on schema private from public;

create table private.ai_attempts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  quota_day date not null,
  attempts integer not null
);
alter table private.ai_attempts enable row level security;

create function private.count_ai_attempt()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  used integer;
begin
  -- The AI allowance resets at 00:00 UTC, which is 09:00 in Korea.
  insert into private.ai_attempts as a (user_id, quota_day, attempts)
  values (new.user_id, (now() at time zone 'UTC')::date, 1)
  on conflict (user_id) do update set
    attempts = case when a.quota_day = excluded.quota_day then a.attempts + 1 else 1 end,
    quota_day = excluded.quota_day
  returning a.attempts into used;

  -- The Data API turns this code into HTTP 429. Raising also undoes the claim.
  if used > 5 then
    raise sqlstate 'PT429' using message = 'Daily AI attempt limit reached';
  end if;
  return null;
end;
$$;

revoke execute on function private.count_ai_attempt() from public;

-- These run after the row is stored, so an insert that finds an existing review
-- is not counted.
create trigger week_reviews_count_first_claim
  after insert on public.week_reviews
  for each row when (new.claimed_at is not null)
  execute function private.count_ai_attempt();

create trigger week_reviews_count_later_claim
  after update on public.week_reviews
  for each row when (new.claimed_at is not null and new.claimed_at is distinct from old.claimed_at)
  execute function private.count_ai_attempt();
