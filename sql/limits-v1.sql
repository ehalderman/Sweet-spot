-- Limits on what visitors can send, so a bot can't flood the lists or fill the database (Erwin, 24 Dec 2026).
-- Counted over everyone together, because a bot can invent a new device id for every entry.
-- Over the limit the app gets error 429 and that entry is not saved; brews and accounts are not touched. To change a limit, edit the numbers and run this file again.
create or replace function public.limit_inserts() returns trigger language plpgsql security definer set search_path = '' as $$
declare per_hour int := tg_argv[0]; per_day int := tg_argv[1]; col text := tg_argv[2]; h int; d int;
begin
  if coalesce(current_setting('role', true), '') not in ('anon', 'authenticated') then return new; end if;  -- our own work in the SQL editor
  -- the database sets the time itself, so nobody can get around the limit with an old date
  if tg_table_name = 'events' then new.ts := now(); else new.created_at := now(); end if;
  execute format('select count(*) filter (where %1$I > now() - interval ''1 hour''), count(*) from public.%2$I where %1$I > now() - interval ''1 day''', col, tg_table_name) into h, d;
  if h >= per_hour or d >= per_day then raise exception 'Too many messages right now. Please try again later.' using errcode = 'PT429'; end if;
  return new;
end $$;
revoke all on function public.limit_inserts() from public, anon, authenticated;

create index if not exists suggestions_created on public.suggestions (created_at);
create index if not exists feedback_created on public.feedback (created_at);

--                                                                                                                     per hour, per day
create or replace trigger limit_inserts before insert on public.suggestions for each row execute function public.limit_inserts(100, 500, 'created_at');
create or replace trigger limit_inserts before insert on public.feedback for each row execute function public.limit_inserts(20, 60, 'created_at');
create or replace trigger limit_inserts before insert on public.events for each row execute function public.limit_inserts(3000, 20000, 'ts');

-- the other fields already had a maximum size
alter table public.suggestions drop constraint if exists suggestions_extra_size;
alter table public.suggestions add constraint suggestions_extra_size check (pg_column_size(extra) < 2000);
