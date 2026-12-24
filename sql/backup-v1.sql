-- NOT RUN YET. Once it runs, add this to the privacy page (renderPrivacy, With an account) and remove these two lines:
-- "Once a week we make a safety copy, which only we can open and which is deleted after 4 weeks. So if you delete your account, it is gone from the app at once and from the last copy within 4 weeks."
-- Weekly safety copy inside the database (Erwin, 23 Dec 2026). Helps after a mistake: a wrong delete, a bad change, a broken sync.
-- It does NOT help if the whole Supabase project is lost: for that a copy outside Supabase is needed.
-- Private: schema "backup" is not reachable from the app or the website, only from the Supabase SQL editor.
-- Kept: the last 4 weekly copies. Screenshots of feedback and passwords are left out.
create extension if not exists pg_cron;
create schema if not exists backup;
revoke all on schema backup from public, anon, authenticated;
create table if not exists backup.weekly (day date not null, tbl text not null, n int not null, data jsonb not null, primary key (day, tbl));
alter table backup.weekly enable row level security;
revoke all on backup.weekly from public, anon, authenticated;

create or replace function backup.run() returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into backup.weekly (day, tbl, n, data)
  select current_date, t.tbl, coalesce(jsonb_array_length(t.data), 0), coalesce(t.data, '[]'::jsonb) from (
    select 'user_data' tbl, (select jsonb_agg(to_jsonb(x)) from public.user_data x) data
    union all select 'suggestions', (select jsonb_agg(to_jsonb(x)) from public.suggestions x)
    union all select 'feedback', (select jsonb_agg(to_jsonb(x) - 'shot') from public.feedback x)
    union all select 'admins', (select jsonb_agg(to_jsonb(x)) from public.admins x)
    union all select 'stats_settings', (select jsonb_agg(to_jsonb(x)) from public.stats_settings x)
    union all select 'accounts', (select jsonb_agg(jsonb_build_object('id', u.id, 'email', u.email, 'created_at', u.created_at)) from auth.users u)
  ) t
  on conflict (day, tbl) do update set n = excluded.n, data = excluded.data;
  delete from backup.weekly where day < current_date - 27;
end $$;
revoke all on function backup.run() from public, anon, authenticated;

-- every Monday 03:15 UTC; scheduling the same name again replaces it
select cron.schedule('weekly-backup', '15 3 * * 1', 'select backup.run()');
select backup.run();

-- Look:     select day, tbl, n from backup.weekly order by 1 desc, 2;
-- Restore one person's brews from a copy (check first what is there now):
--   insert into public.user_data select r.* from backup.weekly w, jsonb_populate_recordset(null::public.user_data, w.data) r
--   where w.day = '2026-12-28' and w.tbl = 'user_data' and r.user_id = '...' on conflict (user_id) do update set data = excluded.data;
