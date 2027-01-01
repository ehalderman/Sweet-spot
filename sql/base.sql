-- The first part of the database: accounts' brews, suggestions, feedback and usage counts.
-- Read from the live database on 1 January 2027. These parts already exist there, so never run this file on the live database.
-- For a new, empty Supabase project: run this file first, then the others in the order of sql/README.md.

-- The owners of the app. Add yourself by hand: insert into public.admins values ('<your user id from Authentication > Users>');
create table public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admins enable row level security;  -- no rules: nobody can read or change it from the app

create function public.is_admin() returns boolean language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid())
$$;

-- One row per account: everything in S of index.html (brews, equipment and so on)
create table public.user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.user_data enable row level security;
create policy "own data select" on public.user_data for select to authenticated using ((select auth.uid()) = user_id);
create policy "own data insert" on public.user_data for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own data update" on public.user_data for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own data delete" on public.user_data for delete to authenticated using ((select auth.uid()) = user_id);

-- What people add that isn't in our lists. Visitors can only add; the owner reads it in Supabase
create table public.suggestions (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('method', 'recipe', 'grinder', 'roaster', 'coffee', 'other')),
  text text not null check (char_length(text) between 1 and 500),
  extra jsonb not null default '{}',
  device text check (char_length(device) <= 64),
  user_id uuid default auth.uid(),
  status text not null default 'new' check (status in ('new', 'found', 'added', 'not_found', 'rejected')),
  note text,
  checked_at timestamptz
);
alter table public.suggestions enable row level security;
create policy "anyone can suggest" on public.suggestions for insert to anon, authenticated
  with check (status = 'new' and note is null and checked_at is null and (user_id is null or user_id = (select auth.uid())));

-- Messages from Send feedback. shot = the screenshot, as a data: address
create table public.feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  device text check (char_length(device) <= 64),
  user_id uuid default auth.uid(),
  name text check (char_length(name) <= 60),
  note text not null check (char_length(note) between 1 and 2000),
  page text check (char_length(page) <= 120),
  context jsonb not null default '{}' check (pg_column_size(context) < 8000),
  shot text check (shot is null or (char_length(shot) < 900000 and shot like 'data:image/%')),
  status text not null default 'new' check (status in ('new', 'seen', 'done'))
);
alter table public.feedback enable row level security;
create policy "anyone can send feedback" on public.feedback for insert to anon, authenticated
  with check (status = 'new' and (user_id is null or user_id = (select auth.uid())));

-- Anonymous usage counts (track() in index.html). device = a random id per browser
create table public.events (
  id bigint generated always as identity primary key,
  ts timestamptz not null default now(),
  device text not null check (char_length(device) <= 64),
  name text not null check (char_length(name) <= 40),
  props jsonb not null default '{}' check (pg_column_size(props) < 2000),
  site text check (char_length(site) <= 20)
);
create index events_ts on public.events (ts);
create index events_name on public.events (name, ts);
alter table public.events enable row level security;
create policy "anyone can log events" on public.events for insert to anon, authenticated with check (true);

-- The feedback list in Usage stats, only for owners
create function public.admin_feedback(lim integer default 50) returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id',id,'at',created_at,'name',name,'note',note,'page',page,'context',context,'has_shot',shot is not null,'status',status) order by created_at desc)
    from (select * from public.feedback order by created_at desc limit greatest(1, least(lim, 200))) f), '[]'::jsonb);
end $$;
create function public.admin_feedback_shot(fid bigint) returns text language plpgsql stable security definer set search_path to '' as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return (select shot from public.feedback where id = fid);
end $$;
create function public.admin_feedback_status(fid bigint, st text) returns void language plpgsql security definer set search_path to '' as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  update public.feedback set status = st where id = fid and st in ('new','seen','done');
end $$;

-- Delete my account
create function public.delete_me() returns void language plpgsql security definer set search_path to '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from public.user_data where user_id = auth.uid();
  update public.suggestions set user_id = null where user_id = auth.uid();
  delete from public.feedback where user_id = auth.uid();
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.is_admin(), public.admin_feedback(integer), public.admin_feedback_shot(bigint), public.admin_feedback_status(bigint, text), public.delete_me() from public, anon;
grant execute on function public.is_admin(), public.admin_feedback(integer), public.admin_feedback_shot(bigint), public.admin_feedback_status(bigint, text), public.delete_me() to authenticated;
