-- Cupgrade Café v2 (25 Dec 2026). Run once in the Supabase SQL editor, after cafe-v1.sql. Running it twice does no harm.
-- What it does: batch brew and hand filter next to espresso, what the team does with each coffee, how strong it was, and higher limits.
-- It only touches tables that start with cafe_. It removes cafe_shifts ("who is in today"), which the page no longer uses.
begin;

-- the store's filter equipment
alter table public.cafe_bars add column if not exists batch text check (length(batch) <= 80), add column if not exists hand text[] not null default '{}' check (cardinality(hand) <= 20 and length(array_to_string(hand, ',')) <= 500);
grant insert (batch, hand), update (batch, hand) on public.cafe_bars to authenticated;

-- what kind of coffee it is, and what the team does with it.
-- task empty = by itself: "Taste every day" once there is a recipe, "Find the recipe" before that. Only a manager may choose something else
alter table public.cafe_recipes add column if not exists kind text not null default 'espresso' check (kind in ('espresso','batch','hand')),
  add column if not exists method text check (length(method) <= 40), add column if not exists task text check (task in ('taste','find','off'));
grant insert (kind, method), update (task) on public.cafe_recipes to authenticated;
create or replace function public.cafe_task() returns trigger language plpgsql set search_path to '' as $f$ begin
  if new.task is distinct from old.task and new.store_id not in (select public.cafe_my_stores(true)) then raise exception 'only a manager' using errcode = '42501'; end if;
  -- the recipe is found: from now on it is tasted
  if new.set_at is distinct from old.set_at and new.task = 'find' then new.task := null; end if;
  return new; end $f$;
revoke all on function public.cafe_task() from public, anon, authenticated;
drop trigger if exists cafe_task on public.cafe_recipes;
create trigger cafe_task before update on public.cafe_recipes for each row execute function public.cafe_task();

-- weak or strong, only asked for filter
alter table public.cafe_shots add column if not exists strength smallint check (strength between -1 and 1);
grant insert (strength) on public.cafe_shots to authenticated;

-- a batch brewer makes up to 6 litres. An espresso keeps its old limits
alter table public.cafe_recipes drop constraint if exists cafe_recipes_dose_check, drop constraint if exists cafe_recipes_yield_check, drop constraint if exists cafe_recipes_secs_check, drop constraint if exists cafe_recipes_espresso_check,
  add constraint cafe_recipes_dose_check check (dose between 1 and 1000), add constraint cafe_recipes_yield_check check (yield between 1 and 20000), add constraint cafe_recipes_secs_check check (secs between 1 and 3600),
  add constraint cafe_recipes_espresso_check check (kind <> 'espresso' or (dose <= 60 and yield <= 400 and coalesce(secs, 1) <= 300));
alter table public.cafe_shots drop constraint if exists cafe_shots_dose_check, drop constraint if exists cafe_shots_yield_check, drop constraint if exists cafe_shots_secs_check,
  add constraint cafe_shots_dose_check check (dose between 1 and 1000), add constraint cafe_shots_yield_check check (yield between 1 and 20000), add constraint cafe_shots_secs_check check (secs between 1 and 3600);

-- nobody keeps track of who is working any more
create or replace function public.cafe_forget() returns trigger language plpgsql security definer set search_path to '' as $f$ begin
  update public.cafe_shots set member_id = null where ts < now() - interval '90 days' and member_id is not null; return null; end $f$;
drop table if exists public.cafe_shifts;

-- the test café, now with filter
create or replace function public.cafe_make_test() returns uuid language plpgsql security definer set search_path to '' as $f$
declare o uuid; s1 uuid; s2 uuid; b1 uuid; b2 uuid; g1 uuid; g2 uuid; g3 uuid; m0 uuid; m uuid[]; c1 uuid; c2 uuid; c3 uuid; c4 uuid; c5 uuid; r1 uuid; r2 uuid; r3 uuid; r4 uuid; r5 uuid; r6 uuid; c6 uuid; n text; x uuid;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  delete from public.cafe_orgs where is_test;
  insert into public.cafe_orgs (name, is_test) values ('Test Café', true) returning id into o;
  insert into public.cafe_stores (org_id, name) values (o, 'Centre') returning id into s1;
  insert into public.cafe_stores (org_id, name) values (o, 'Station') returning id into s2;
  insert into public.cafe_bars (store_id, name, machine, batch, hand) values (s1, 'Main bar', 'La Marzocco Linea PB', '3TEMP Hipster', '{V60,AeroPress}') returning id into b1;
  insert into public.cafe_bars (store_id, name, machine) values (s2, 'Main bar', 'Victoria Arduino Eagle One') returning id into b2;
  insert into public.cafe_grinders (bar_id, name, step) values (b1, 'Mahlkönig E65S', 0.1) returning id into g1;
  insert into public.cafe_grinders (bar_id, name, step) values (b1, 'Mahlkönig EK43', 0.1) returning id into g2;
  insert into public.cafe_grinders (bar_id, name, step) values (b2, 'Victoria Arduino Mythos', 1) returning id into g3;
  insert into public.cafe_members (org_id, name, role) values (o, 'Robin', 'manager') returning id into m0;
  insert into public.cafe_member_stores values (m0, s1, o), (m0, s2, o);
  foreach n in array array['Noor','Sam','Mai','Tom'] loop
    insert into public.cafe_members (org_id, name) values (o, n) returning id into x; m := m || x;
    insert into public.cafe_member_stores values (x, case when n = 'Tom' then s2 else s1 end, o); end loop;
  insert into public.cafe_coffees (org_id, name, roast) values (o, 'House blend', 'medium') returning id into c1;
  insert into public.cafe_coffees (org_id, name, roast) values (o, 'Ethiopia, washed', 'light') returning id into c2;
  insert into public.cafe_coffees (org_id, name, roast) values (o, 'Colombia, new', 'light') returning id into c3;
  insert into public.cafe_coffees (org_id, name, roast) values (o, 'Brazil, natural', 'medium') returning id into c4;
  insert into public.cafe_coffees (org_id, name, roast) values (o, 'Kenya, new harvest', 'light') returning id into c5;
  insert into public.cafe_coffees (org_id, name, roast) values (o, 'House filter', 'light') returning id into c6;
  insert into public.cafe_stock (store_id, coffee_id, org_id, status) values (s1, c4, o, 'stock'), (s1, c5, o, 'soon'), (s2, c5, o, 'soon');
  insert into public.cafe_recipes (org_id, store_id, bar_id, coffee_id, grinder_id, dose, yield, secs, grind, set_at) values (o, s1, b1, c1, g1, 18, 36, 28, 2.4, now() - interval '9 days') returning id into r1;
  insert into public.cafe_recipes (org_id, store_id, bar_id, coffee_id, grinder_id, dose, yield, secs, grind, set_at) values (o, s1, b1, c2, g2, 18, 40, 27, 1.6, now() - interval '5 days') returning id into r2;
  insert into public.cafe_recipes (org_id, store_id, bar_id, coffee_id, grinder_id, dose, yield, secs, grind) values (o, s1, b1, c3, g2, 18, 38, 28, 1.8) returning id into r3;
  insert into public.cafe_recipes (org_id, store_id, bar_id, coffee_id, grinder_id, dose, yield, secs, grind, set_at) values (o, s2, b2, c1, g3, 18, 36, 28, 42, now() - interval '9 days') returning id into r4;
  insert into public.cafe_recipes (org_id, store_id, bar_id, coffee_id, grinder_id, kind, dose, yield, secs, grind, set_at) values (o, s1, b1, c6, g2, 'batch', 108, 1800, 330, 9, now() - interval '9 days') returning id into r5;
  insert into public.cafe_recipes (org_id, store_id, bar_id, coffee_id, grinder_id, kind, method, dose, yield, secs, grind) values (o, s1, b1, c2, g2, 'hand', 'V60', 15, 250, 200, 8) returning id into r6;
  insert into public.cafe_shots (recipe_id, store_id, member_id, ts, dose, yield, secs, grind, taste, note) values
    (r1, s1, m[1], now() - interval '26 hours', 18, 36, 28, 2.4, 0, null), (r1, s1, m[2], now() - interval '25 hours', 18, 36, 27, 2.4, 0, null),
    (r1, s1, m[3], now() - interval '24 hours', 18, 36, 26, 2.4, -1, null), (r2, s1, m[1], now() - interval '26 hours', 18, 40, 27, 1.6, 0, 'Lovely, floral'),
    (r2, s1, m[2], now() - interval '25 hours', 18, 41, 27, 1.6, 0, null), (r1, s1, m[1], now() - interval '20 minutes', 18, 36, 24, 2.4, -1, null),
    (r3, s1, m[1], now() - interval '3 hours', 18, 38, 20, 2.0, -2, 'Ran very fast'), (r3, s1, m[2], now() - interval '10 minutes', 18, 38, 23, 1.8, -1, null),
    (r4, s2, m[4], now() - interval '15 minutes', 18, 36, 28, 42, 0, null);
  insert into public.cafe_shots (recipe_id, store_id, member_id, ts, dose, yield, secs, grind, taste, strength) values
    (r5, s1, m[2], now() - interval '25 hours', 108, 1800, 330, 9, 0, 0), (r5, s1, m[3], now() - interval '40 minutes', 108, 1800, 330, 9, 0, -1), (r6, s1, m[2], now() - interval '2 hours', 15, 250, 175, 8, -1, 0);
  update public.cafe_shots s set roasted = current_date - case when s.recipe_id in (r1, r4) then 12 else 8 end, batch = case when s.recipe_id in (r1, r4) then 'HB-214' end where s.store_id in (s1, s2);
  return o; end $f$;

notify pgrst, 'reload schema';
commit;
