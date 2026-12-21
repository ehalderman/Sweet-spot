-- Sweet Spot usage stats v3 (21 Dec 2026): Find coffee taps and where "+ Add" happens. Adds a function, changes nothing else.
create or replace function public.admin_stats_extra(days integer default 30)
returns jsonb language plpgsql stable security definer set search_path to '' as $f$
declare since timestamptz := now() - make_interval(days => greatest(1, least(days, 365)));
  sd date; exc text[]; r jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  select s.start_date, s.excluded into sd, exc from public.stats_settings s where s.id = 1;
  exc := coalesce(exc, '{}');
  if sd is not null and sd::timestamptz > since then since := sd::timestamptz; end if;
  with ev as (select * from public.events e where e.ts >= since and not (e.device = any(exc)))
  select jsonb_build_object(
    'find', jsonb_build_object(
      'open', (select count(distinct device) from ev where name = 'find_open'),
      'roaster_view', (select count(distinct device) from ev where name = 'roaster_view'),
      'coffee_view', (select count(distinct device) from ev where name = 'coffee_view'),
      'brew_this', (select count(distinct device) from ev where name = 'brew_this'),
      'filter', (select count(distinct device) from ev where name = 'coffee_filter'),
      'search', (select count(distinct device) from ev where name = 'fc_search')),
    'links', coalesce((select jsonb_object_agg(k, n) from (select props->>'k' k, count(*) n from ev where name = 'roaster_link' group by 1) s), '{}'::jsonb),
    'link_roasters', coalesce((select jsonb_agg(jsonb_build_object('r', r, 'n', n) order by n desc) from (select props->>'r' r, count(*) n from ev where name = 'roaster_link' group by 1 order by 2 desc limit 10) s), '[]'::jsonb),
    'roasters', coalesce((select jsonb_agg(jsonb_build_object('r', r, 'n', n) order by n desc) from (select props->>'r' r, count(distinct device) n from ev where name = 'roaster_view' group by 1 order by 2 desc limit 10) s), '[]'::jsonb),
    'searches', coalesce((select jsonb_agg(jsonb_build_object('q', q, 'n', n) order by n desc) from (select props->>'q' q, count(distinct device) n from ev where name = 'fc_search' group by 1 order by 2 desc limit 15) s), '[]'::jsonb),
    'adds', coalesce((select jsonb_agg(jsonb_build_object('kind', kind, 'from', f, 'n', n) order by n desc) from (select x.kind, coalesce(x.extra->>'from', 'not recorded') f, count(*) n from public.suggestions x where x.created_at >= since and not (coalesce(x.device, '') = any(exc)) group by 1, 2) s), '[]'::jsonb)
  ) into r;
  return r;
end $f$;
revoke all on function public.admin_stats_extra(integer) from public, anon;
grant execute on function public.admin_stats_extra(integer) to authenticated;
