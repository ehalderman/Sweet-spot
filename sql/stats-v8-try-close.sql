-- Cupgrade usage stats v8 (23 Dec 2026): v4 plus how many phones closed the "Something new?" line (event try_close). Only the pop-ups function changes.
create or replace function public.admin_stats_pops(days integer default 30)
returns jsonb language plpgsql stable security definer set search_path to '' as $f$
declare since timestamptz := now() - make_interval(days => greatest(1, least(days, 365)));
  sd date; exc text[]; r jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  select s.start_date, s.excluded into sd, exc from public.stats_settings s where s.id = 1;
  exc := coalesce(exc, '{}');
  if sd is not null and sd::timestamptz > since then since := sd::timestamptz; end if;
  with ev as (select e.ts, e.device, e.name, e.props from public.events e where e.ts >= since and not (e.device = any(exc))),
  seen as (select device, case when name = 'try_seen' then 'try' else props->>'p' end p, min(ts) ts from ev where name in ('pop_seen','try_seen') group by 1, 2),
  goal(p, name) as (values ('gear','gear_added'),('gear','machine_pick'),('home','installed'),('save','brew_saved'),('acct','signup'),('rate','pop_rate')),
  done as (
    select distinct s.p, s.device from seen s join goal g on g.p = s.p join ev on ev.device = s.device and ev.name = g.name and ev.ts >= s.ts and ev.ts < s.ts + interval '7 days'
    union
    select 'try', t.device from ev t join ev b on b.device = t.device and b.name in ('recipe_start','easy_start') and b.props->>'rk' = t.props->>'rk' and b.ts >= t.ts and b.ts < t.ts + interval '7 days' where t.name = 'try_seen'
    union
    select 'share', device from ev where name = 'share_open'),
  tap as (select distinct case when name = 'try_tap' then 'try' else props->>'p' end p, device from ev where name in ('pop_tap','try_tap')),
  shut as (select distinct 'try' p, device from ev where name = 'try_close'),
  rating as (select distinct on (device) (props->>'r')::numeric n from ev where name = 'pop_rate' and props->>'r' ~ '^[1-5]$' order by device, ts desc)
  select jsonb_build_object(
    'pops', (select jsonb_object_agg(k, jsonb_build_object(
      'seen', (select count(*) from seen where p = k),
      'tap', (select count(*) from tap where p = k),
      'done', (select count(*) from done where p = k),
      'close', (select count(*) from shut where p = k))) from unnest(array['gear','home','save','acct','rate','share','try']) k),
    'rate', (select jsonb_build_object('n', count(*), 'avg', round(avg(n), 2)) from rating),
    'pwa', (select count(distinct device) from ev where name = 'app_open' and props->>'pwa' = 'true'),
    'phones', (select count(distinct device) from ev where name = 'app_open')
  ) into r;
  return r;
end $f$;
revoke all on function public.admin_stats_pops(integer) from public, anon;
grant execute on function public.admin_stats_pops(integer) to authenticated;
