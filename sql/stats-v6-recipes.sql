-- Cupgrade usage stats v6 (23 Dec 2026): which methods and recipes people open, start and finish. Adds a function, changes nothing else.
-- All numbers are phones. Someone who started also counts as opened, and someone who finished also as started, so the numbers only go down.
-- methods: phones that opened the method page (method_open, sent since 0.19.2). guides: the beginner's guide of that recipe.
create or replace function public.admin_stats_recipes(days integer default 30)
returns jsonb language plpgsql stable security definer set search_path to '' as $f$
declare since timestamptz := now() - make_interval(days => greatest(1, least(days, 365)));
  sd date; exc text[]; r jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  select s.start_date, s.excluded into sd, exc from public.stats_settings s where s.id = 1;
  exc := coalesce(exc, '{}');
  if sd is not null and sd::timestamptz > since then since := sd::timestamptz; end if;
  with ev as (select e.device, e.name, e.props from public.events e where e.ts >= since and not (e.device = any(exc))),
  lv(name, guide, n) as (values ('recipe_view', false, 1), ('recipe_start', false, 2), ('matcha_start', false, 2), ('recipe_done', false, 3), ('shot_timed', false, 3), ('matcha_done', false, 3),
    ('easy_open', true, 1), ('easy_start', true, 2), ('easy_done', true, 3)),
  top as (select ev.props->>'rk' rk, lv.guide, ev.device, max(lv.n) n from ev join lv on lv.name = ev.name where ev.props->>'rk' is not null group by 1, 2, 3),
  rec as (select rk, guide, jsonb_build_object('open', count(*), 'start', count(*) filter (where n >= 2), 'done', count(*) filter (where n >= 3)) j from top group by 1, 2)
  select jsonb_build_object(
    'methods', coalesce((select jsonb_object_agg(m, n) from (select props->>'m' m, count(distinct device) n from ev where name = 'method_open' and props->>'m' is not null group by 1) s), '{}'::jsonb),
    'recipes', coalesce((select jsonb_object_agg(rk, j) from rec where not guide), '{}'::jsonb),
    'guides', coalesce((select jsonb_object_agg(rk, j) from rec where guide), '{}'::jsonb)
  ) into r;
  return r;
end $f$;
revoke all on function public.admin_stats_recipes(integer) from public, anon;
grant execute on function public.admin_stats_recipes(integer) to authenticated;
