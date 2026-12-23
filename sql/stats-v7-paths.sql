-- Cupgrade usage stats v7 (23 Dec 2026): totals per method and the recipes under it. Adds a function, changes nothing else.
-- All numbers are phones. map says which method each recipe belongs to, e.g. {"wac2023":"aeropress"}; the app sends it.
-- methods.total: opened the method page, or any of its recipes or its guide. methods.only: opened the method page and no recipe or guide of it.
-- recipes, guides: opened (also when we only saw a start or finish) and finished.
create or replace function public.admin_stats_paths(days integer default 30, map jsonb default '{}'::jsonb)
returns jsonb language plpgsql stable security definer set search_path to '' as $f$
declare since timestamptz := now() - make_interval(days => greatest(1, least(days, 365)));
  sd date; exc text[]; r jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  select s.start_date, s.excluded into sd, exc from public.stats_settings s where s.id = 1;
  exc := coalesce(exc, '{}');
  if sd is not null and sd::timestamptz > since then since := sd::timestamptz; end if;
  with ev as (select e.device, e.name, e.props from public.events e where e.ts >= since and not (e.device = any(exc))),
  lv(name, guide, fin) as (values ('recipe_view', false, false), ('recipe_start', false, false), ('matcha_start', false, false), ('recipe_done', false, true), ('shot_timed', false, true), ('matcha_done', false, true),
    ('easy_open', true, false), ('easy_start', true, false), ('easy_done', true, true)),
  hit as (select coalesce(map->>(ev.props->>'rk'), 'other') m, ev.props->>'rk' rk, lv.guide, ev.device, bool_or(lv.fin) fin from ev join lv on lv.name = ev.name where ev.props->>'rk' is not null group by 1, 2, 3, 4),
  page as (select distinct ev.props->>'m' m, ev.device from ev where ev.name = 'method_open' and ev.props->>'m' is not null),
  seen as (select m, device from page union select m, device from hit),
  mt as (select s.m, count(*) total, count(*) filter (where not exists (select 1 from hit h where h.m = s.m and h.device = s.device)) alone from seen s group by 1),
  rec as (select rk, guide, jsonb_build_object('open', count(*), 'done', count(*) filter (where fin)) j from hit group by 1, 2)
  select jsonb_build_object(
    'methods', coalesce((select jsonb_object_agg(m, jsonb_build_object('total', total, 'only', alone)) from mt), '{}'::jsonb),
    'recipes', coalesce((select jsonb_object_agg(rk, j) from rec where not guide), '{}'::jsonb),
    'guides', coalesce((select jsonb_object_agg(rk, j) from rec where guide), '{}'::jsonb)
  ) into r;
  return r;
end $f$;
revoke all on function public.admin_stats_paths(integer, jsonb) from public, anon;
grant execute on function public.admin_stats_paths(integer, jsonb) to authenticated;
