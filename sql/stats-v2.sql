-- Sweet Spot usage stats v2 (20 Dec 2026): start date, skip own phones, funnel, return visits, guide steps, taste
create table if not exists public.stats_settings (id int primary key default 1 check (id = 1), start_date date, excluded text[] not null default '{}');
alter table public.stats_settings enable row level security;
insert into public.stats_settings (id) values (1) on conflict do nothing;

create or replace function public.admin_stats_settings(start_date date default null, set_start boolean default false, exclude_device text default null)
returns jsonb language plpgsql security definer set search_path to '' as $f$
declare r jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if set_start then update public.stats_settings s set start_date = admin_stats_settings.start_date where s.id = 1; end if;
  if exclude_device is not null then update public.stats_settings s set excluded = array(select distinct x from unnest(s.excluded || exclude_device) x) where s.id = 1; end if;
  select jsonb_build_object('start_date', s.start_date, 'excluded', cardinality(s.excluded)) into r from public.stats_settings s where s.id = 1;
  return r;
end $f$;

CREATE OR REPLACE FUNCTION public.admin_stats(days integer DEFAULT 30)
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
declare since timestamptz := now() - make_interval(days => greatest(1, least(days, 365)));
  sd date; exc text[]; r jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  select s.start_date, s.excluded into sd, exc from public.stats_settings s where s.id = 1;
  exc := coalesce(exc, '{}');
  if sd is not null and sd::timestamptz > since then since := sd::timestamptz; end if;
  with ev as (select * from public.events e where e.ts >= since and not (e.device = any(exc))),
  seq as (select props->>'t' t, lag(props->>'t') over (partition by device, props->>'rk' order by ts) p from ev where name='brew_saved' and coalesce(props->>'t','none') <> 'none')
  select jsonb_build_object(
    'since', since, 'start_date', sd, 'excluded', cardinality(exc),
    'devices', (select count(distinct device) from ev),
    'accounts', (select count(*) from auth.users),
    'by_day', coalesce((select jsonb_agg(x order by x->>'d') from (select jsonb_build_object('d', to_char(date_trunc('day', ts), 'YYYY-MM-DD'), 'devices', count(distinct device), 'events', count(*)) x from ev group by date_trunc('day', ts)) s), '[]'::jsonb),
    'events', coalesce((select jsonb_object_agg(name, n) from (select name, count(*) n from ev group by name) s), '{}'::jsonb),
    'funnel', jsonb_build_array(
      jsonb_build_object('k','Opened the app','n',(select count(distinct device) from ev where name='app_open')),
      jsonb_build_object('k','Finished setup','n',(select count(distinct device) from ev where name='setup_done')),
      jsonb_build_object('k','Started a brew','n',(select count(distinct device) from ev where name in ('recipe_start','easy_start'))),
      jsonb_build_object('k','Finished a brew','n',(select count(distinct device) from ev where name in ('recipe_done','easy_done','shot_timed'))),
      jsonb_build_object('k','Saved a brew','n',(select count(distinct device) from ev where name='brew_saved')),
      jsonb_build_object('k','Rated a brew','n',(select count(distinct device) from ev where name='brew_saved' and props->>'rated'='true'))),
    'returning', jsonb_build_object(
      'days2', (select count(*) from (select device from ev where name='app_open' group by device having count(distinct ts::date) >= 2) s),
      'brew2', (select count(*) from (select device from ev where name='brew_saved' group by device having count(distinct ts::date) >= 2) s),
      'again', (select count(distinct device) from ev where name='brew_again')),
    'guide', coalesce((select jsonb_object_agg(rk, steps) from (select rk, jsonb_object_agg(i, d) steps from (select props->>'rk' rk, props->>'i' i, count(distinct device) d from ev where name='easy_step' group by 1,2) a group by rk) b), '{}'::jsonb),
    'recipe_view', coalesce((select jsonb_object_agg(rk, d) from (select props->>'rk' rk, count(distinct device) d from ev where name='recipe_view' group by 1) a), '{}'::jsonb),
    'bys', coalesce((select jsonb_object_agg(rk, d) from (select props->>'rk' rk, count(distinct device) d from ev where name='bys_open' group by 1) a), '{}'::jsonb),
    'guide_open', coalesce((select jsonb_object_agg(rk, d) from (select props->>'rk' rk, count(distinct device) d from ev where name='easy_open' group by 1) a), '{}'::jsonb),
    'guide_done', coalesce((select jsonb_object_agg(rk, d) from (select props->>'rk' rk, count(distinct device) d from ev where name='easy_done' group by 1) a), '{}'::jsonb),
    'taste', jsonb_build_object(
      'good', (select count(*) from ev where name='brew_saved' and props->>'t'='good'),
      'off', (select count(*) from ev where name='brew_saved' and props->>'t'='off'),
      'after_off', (select count(*) from seq where p='off'),
      'fixed', (select count(*) from seq where p='off' and t='good')),
    'recipes', coalesce((select jsonb_agg(jsonb_build_object('k', k, 'starts', stt, 'done', dn) order by stt desc) from (select props->>'rk' k, count(*) filter (where name = 'recipe_start') stt, count(*) filter (where name = 'recipe_done') dn from ev where name in ('recipe_start','recipe_done') group by props->>'rk') s), '[]'::jsonb),
    'methods', coalesce((select jsonb_object_agg(m, n) from (select props->>'m' m, count(*) n from ev where name = 'brew_saved' group by props->>'m') s), '{}'::jsonb),
    'grinders', coalesce((select jsonb_object_agg(g, n) from (select props->>'g' g, count(distinct device) n from ev where name = 'brew_saved' and props ? 'g' group by props->>'g' order by 2 desc limit 15) s), '{}'::jsonb),
    'logos', coalesce((select jsonb_object_agg(k, n) from (select k, count(*) n from (select distinct on (device) substr(name, 6) k from public.events where name like 'logo\_%' and not (device = any(exc)) order by device, ts desc) l group by k) s), '{}'::jsonb),
    'suggestions', coalesce((select jsonb_agg(jsonb_build_object('at', created_at, 'kind', kind, 'text', text, 'extra', extra, 'status', status, 'note', note) order by created_at desc) from (select * from public.suggestions order by created_at desc limit 100) s), '[]'::jsonb)
  ) into r;
  return r;
end $function$;

-- as it is in the live database: not for visitors without an account (the function itself also checks that you are an owner)
revoke all on function public.admin_stats(integer) from public, anon;
grant execute on function public.admin_stats(integer) to authenticated;
