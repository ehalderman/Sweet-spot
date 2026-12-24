-- Cupgrade usage stats v9 (24 Dec 2026): real people apart from phones that only opened the page. Adds a function, changes nothing else.
-- people = phones that did something. Phones that only sent events that come by themselves (the list "auto") are not people yet:
--   looked = kept the page open for 5 seconds without a tap (first_look), gone = left sooner, or a bot or link preview. first_look, first_tap, dev, from and app_error exist since 0.22.4.
-- Everything else in the answer is counted in people, so bots don't change the percentages.
create or replace function public.admin_stats_people(days integer default 30)
returns jsonb language plpgsql stable security definer set search_path to '' as $f$
declare since timestamptz := now() - make_interval(days => greatest(1, least(days, 365)));
  sd date; exc text[]; r jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  select s.start_date, s.excluded into sd, exc from public.stats_settings s where s.id = 1;
  exc := coalesce(exc, '{}');
  if sd is not null and sd::timestamptz > since then since := sd::timestamptz; end if;
  with al as (select e.ts, e.device, e.name, e.props from public.events e where e.ts >= since and not (e.device = any(exc))),
  ph as (select device, bool_or(name <> all(array['app_open','app_error','first_look','welcome_seen','hello_seen','news_seen','pop_seen','try_seen'])) person, bool_or(name = 'first_look') looked from al group by 1),
  ev as (select al.* from al join ph on ph.device = al.device and ph.person),
  op as (select * from ev where name = 'app_open'),
  dev as (select distinct on (device) device, props->>'dev' k from op where props ? 'dev' order by device, ts desc),
  src as (select distinct on (device) device, props->>'from' k from op where props ? 'from' order by device, ts),
  co as (select distinct on (device) device, props->>'co' k from op where props->>'co' ~ '^[A-Z]{2}$' order by device, ts desc)
  select jsonb_build_object(
    'people', (select count(*) from ph where person),
    'looked', (select count(*) from ph where not person and looked),
    'gone', (select count(*) from ph where not person and not looked),
    'by_day', coalesce((select jsonb_object_agg(d, n) from (select to_char(ts, 'YYYY-MM-DD') d, count(distinct device) n from ev group by 1) s), '{}'::jsonb),
    'steps', jsonb_build_object(
      'setup', (select count(distinct device) from ev where name = 'setup_done'),
      'start', (select count(distinct device) from ev where name in ('recipe_start','easy_start','matcha_start')),
      'finish', (select count(distinct device) from ev where name in ('recipe_done','easy_done','shot_timed','matcha_done')),
      'save', (select count(distinct device) from ev where name = 'brew_saved'),
      'rate', (select count(distinct device) from ev where name = 'brew_saved' and props->>'rated' = 'true')),
    'days2', (select count(*) from (select device from ev group by device having count(distinct ts::date) >= 2) s),
    'brew2', (select count(*) from (select device from ev where name = 'brew_saved' group by device having count(distinct ts::date) >= 2) s),
    'again', (select count(distinct device) from ev where name = 'brew_again'),
    'devices', coalesce((select jsonb_object_agg(k, n) from (select k, count(*) n from dev group by 1) s), '{}'::jsonb),
    'from', coalesce((select jsonb_object_agg(k, n) from (select k, count(*) n from src group by 1 order by 2 desc limit 15) s), '{}'::jsonb),
    'countries', coalesce((select jsonb_object_agg(k, n) from (select k, count(*) n from co group by 1) s), '{}'::jsonb),
    'errors', coalesce((select jsonb_agg(jsonb_build_object('m', m, 'v', v, 'n', n, 'people', p) order by p desc, n desc) from (select left(props->>'m', 160) m, max(props->>'v') v, count(*) n, count(distinct device) p from al where name = 'app_error' group by 1 order by 4 desc, 3 desc limit 10) s), '[]'::jsonb),
    'error_phones', (select count(distinct device) from al where name = 'app_error')
  ) into r;
  return r;
end $f$;
revoke all on function public.admin_stats_people(integer) from public, anon;
grant execute on function public.admin_stats_people(integer) to authenticated;
