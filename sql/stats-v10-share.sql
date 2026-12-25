-- Cupgrade usage stats v10 (25 Dec 2026): sharing. A new function, nothing existing changes. The first four count times, the last three phones.
create or replace function public.admin_stats_share(days integer default 30)
returns jsonb language plpgsql stable security definer set search_path to '' as $f$
declare since timestamptz := now() - make_interval(days => greatest(1, least(days, 365)));
  sd date; exc text[]; r jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  select s.start_date, s.excluded into sd, exc from public.stats_settings s where s.id = 1;
  exc := coalesce(exc, '{}');
  if sd is not null and sd::timestamptz > since then since := sd::timestamptz; end if;
  select jsonb_build_object(
    'page', count(*) filter (where e.name = 'share_page'),
    'tap', count(*) filter (where e.name = 'share_tap'),
    'sent', count(*) filter (where e.name = 'share_sent'),
    'copy', count(*) filter (where e.name = 'share_copy'),
    'link', count(distinct e.device) filter (where e.name = 'share_open'),
    'qr', count(distinct e.device) filter (where e.name = 'app_open' and e.props->>'from' = 'Share Cupgrade (QR code)'),
    'cafe', count(distinct e.device) filter (where e.name = 'app_open' and e.props->>'from' = 'a café (QR code)')
  ) into r from public.events e where e.ts >= since and not (e.device = any(exc));
  return r;
end $f$;
revoke all on function public.admin_stats_share(integer) from public, anon;
grant execute on function public.admin_stats_share(integer) to authenticated;
