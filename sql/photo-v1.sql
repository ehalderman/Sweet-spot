-- Add a coffee from a photo (Erwin, 2 Jan 2027): a test for the owners and the people in photo_testers.
-- The photo itself is never stored. supabase/functions/read-coffee-bag does the reading.

-- Who may try it. Add someone: insert into public.photo_testers values ('name@example.com');  (the address of their Cupgrade account, in small letters)
create table public.photo_testers (email text primary key check (email = lower(email)), added_at timestamptz not null default now());
alter table public.photo_testers enable row level security;  -- no rules: nobody can read or change it from the app

-- One row per photo: what was read, what the person made of it, and the tokens it cost
create table public.photo_reads (
  id bigint generated always as identity primary key,
  ts timestamptz not null default now(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'started' check (status in ('started', 'read', 'failed')),
  tokens_in integer,
  tokens_out integer,
  ms integer,
  result jsonb,
  saved jsonb check (pg_column_size(saved) < 2000)
);
create index photo_reads_ts on public.photo_reads (ts);
create index photo_reads_user on public.photo_reads (user_id, ts);
alter table public.photo_reads enable row level security;  -- no rules

-- For the app: show the photo button?
create function public.photo_allowed() returns boolean language sql stable security definer set search_path to '' as $$
  select public.is_admin() or exists (
    select 1 from auth.users u join public.photo_testers t on t.email = lower(u.email)
    where u.id = auth.uid() and u.email_confirmed_at is not null)
$$;

-- Only for the function that reads the photo. Counts first, so a photo that fails counts too. 0 = not a tester, -1 = the person's limit of today, -2 = everyone's limit of this month
create function public.photo_start(uid uuid) returns bigint language plpgsql security definer set search_path to '' as $$
declare per_day int := 30; per_month int := 500; n bigint;
begin
  if not exists (select 1 from public.admins a where a.user_id = uid) and not exists (
    select 1 from auth.users u join public.photo_testers t on t.email = lower(u.email) where u.id = uid and u.email_confirmed_at is not null)
  then return 0; end if;
  perform pg_advisory_xact_lock(hashtext('photo_start'));  -- one at a time, so two photos at once can't slip past the limit
  if (select count(*) from public.photo_reads r where r.user_id = uid and r.ts > now() - interval '1 day') >= per_day then return -1; end if;
  if (select count(*) from public.photo_reads r where r.ts >= date_trunc('month', now())) >= per_month then return -2; end if;
  insert into public.photo_reads (user_id) values (uid) returning id into n;
  return n;
end $$;

-- What the person saved after checking, to see how often the reading was right
create function public.photo_saved(read_id bigint, what jsonb) returns void language sql security definer set search_path to '' as $$
  update public.photo_reads set saved = what where id = read_id and user_id = auth.uid() and saved is null
$$;

revoke all on function public.photo_allowed(), public.photo_start(uuid), public.photo_saved(bigint, jsonb) from public, anon, authenticated;
grant execute on function public.photo_allowed(), public.photo_saved(bigint, jsonb) to authenticated;
grant execute on function public.photo_start(uuid) to service_role;
