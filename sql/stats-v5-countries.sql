-- Cupgrade usage stats v5 (23 Dec 2026): phones per country. Adds a function, changes nothing else.
-- The app sends its country (co) with app_open since 0.19.0; phones that only sent older events are left out. Last country counts.
create or replace function public.admin_stats_countries(days integer default 30)
returns jsonb language plpgsql stable security definer set search_path to '' as $f$
declare since timestamptz := now() - make_interval(days => greatest(1, least(days, 365)));
  sd date; exc text[]; r jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  select s.start_date, s.excluded into sd, exc from public.stats_settings s where s.id = 1;
  exc := coalesce(exc, '{}');
  if sd is not null and sd::timestamptz > since then since := sd::timestamptz; end if;
  with last as (select distinct on (e.device) e.device, e.props->>'co' co from public.events e
      where e.name = 'app_open' and e.ts >= since and e.props->>'co' ~ '^[A-Z]{2}$' and not (e.device = any(exc)) order by e.device, e.ts desc),
  n as (select co, count(*) n from last group by co)
  select coalesce(jsonb_agg(jsonb_build_object('co', co, 'n', n) order by n desc, co), '[]') into r from n;
  return r;
end $f$;
revoke all on function public.admin_stats_countries(integer) from public, anon;
grant execute on function public.admin_stats_countries(integer) to authenticated;
