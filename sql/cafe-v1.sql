-- Cupgrade Café v1 (25 Dec 2026). Adds tables that start with cafe_, changes nothing that exists.
-- Who may do what is decided here, not in the page:
--   owner (is_admin)  everything; the only one who adds cafés and managers.
--   manager           everything inside their own café, except adding cafés and managers.
--   barista           sees the stores they work in; logs their own shots; adds coffees and sets recipes there.
--   anyone else       nothing.
-- A person can exist without a login (user_id is empty): that is how the test café works. Linking a login comes with the invitations (v2).
-- Privacy: after 90 days the name disappears from a shot and the "in today" list is deleted (cafe_forget).
-- Undo everything: see the bottom of this file.

create table public.cafe_orgs (
  id uuid primary key default gen_random_uuid(), name text not null check (length(name) between 1 and 80),
  is_test boolean not null default false, created_at timestamptz not null default now());
create table public.cafe_stores (
  id uuid primary key default gen_random_uuid(), org_id uuid not null references public.cafe_orgs on delete cascade,
  name text not null check (length(name) between 1 and 80), created_at timestamptz not null default now(), unique (id, org_id));
create table public.cafe_bars (
  id uuid primary key default gen_random_uuid(), store_id uuid not null references public.cafe_stores on delete cascade,
  name text not null check (length(name) between 1 and 60), machine text check (length(machine) <= 80), created_at timestamptz not null default now(), unique (id, store_id));
create table public.cafe_grinders (
  id uuid primary key default gen_random_uuid(), bar_id uuid not null references public.cafe_bars on delete cascade,
  name text not null check (length(name) between 1 and 80), step numeric not null default 1 check (step > 0 and step <= 20),
  low_fine boolean not null default true, -- true: a lower number is finer
  created_at timestamptz not null default now(), unique (id, bar_id));
create table public.cafe_members (
  id uuid primary key default gen_random_uuid(), org_id uuid not null references public.cafe_orgs on delete cascade,
  user_id uuid references auth.users on delete cascade, name text not null check (length(name) between 1 and 60),
  role text not null default 'barista' check (role in ('manager','barista')), created_at timestamptz not null default now(), unique (id, org_id), unique (org_id, user_id));
create table public.cafe_member_stores (
  member_id uuid not null, store_id uuid not null, org_id uuid not null, primary key (member_id, store_id),
  foreign key (member_id, org_id) references public.cafe_members (id, org_id) on delete cascade,
  foreign key (store_id, org_id) references public.cafe_stores (id, org_id) on delete cascade);
create table public.cafe_coffees (
  id uuid primary key default gen_random_uuid(), org_id uuid not null references public.cafe_orgs on delete cascade,
  name text not null check (length(name) between 1 and 100), roast text check (length(roast) <= 20), created_at timestamptz not null default now(), unique (id, org_id));
-- a store's own coffees that are not (only) on a bar: coming up or in stock. Not the public list in Find coffee: only the team sees it
create table public.cafe_stock (
  store_id uuid not null, coffee_id uuid not null, org_id uuid not null, status text not null check (status in ('stock','soon')), primary key (store_id, coffee_id),
  foreign key (store_id, org_id) references public.cafe_stores (id, org_id) on delete cascade,
  foreign key (coffee_id, org_id) references public.cafe_coffees (id, org_id) on delete cascade);
-- one coffee on one bar. set_at empty = still dialling in
create table public.cafe_recipes (
  id uuid primary key default gen_random_uuid(), org_id uuid not null, store_id uuid not null, bar_id uuid not null, coffee_id uuid not null, grinder_id uuid,
  dose numeric not null check (dose between 1 and 60), yield numeric not null check (yield between 1 and 400), secs numeric check (secs between 1 and 300), grind numeric check (grind between -100 and 10000),
  set_at timestamptz, on_bar boolean not null default true, created_at timestamptz not null default now(), unique (id, store_id),
  foreign key (store_id, org_id) references public.cafe_stores (id, org_id) on delete cascade,
  foreign key (bar_id, store_id) references public.cafe_bars (id, store_id) on delete cascade,
  foreign key (coffee_id, org_id) references public.cafe_coffees (id, org_id) on delete cascade,
  foreign key (grinder_id, bar_id) references public.cafe_grinders (id, bar_id) on delete set null (grinder_id));
create table public.cafe_shots (
  id uuid primary key default gen_random_uuid(), recipe_id uuid not null, store_id uuid not null, member_id uuid references public.cafe_members on delete set null,
  ts timestamptz not null default now(), dose numeric not null check (dose between 1 and 60), yield numeric not null check (yield between 1 and 400),
  secs numeric check (secs between 1 and 300), grind numeric check (grind between -100 and 10000), taste smallint not null check (taste between -2 and 2), note text check (length(note) <= 200),
  roasted date, batch text check (length(batch) <= 40), -- which bag it was
  foreign key (recipe_id, store_id) references public.cafe_recipes (id, store_id) on delete cascade);
-- who works today, tapped by the team itself
create table public.cafe_shifts (
  store_id uuid not null, member_id uuid not null, day date not null, primary key (store_id, member_id, day),
  foreign key (member_id, store_id) references public.cafe_member_stores (member_id, store_id) on delete cascade);
create index on public.cafe_stores (org_id); create index on public.cafe_bars (store_id); create index on public.cafe_grinders (bar_id);
create index on public.cafe_members (org_id); create index on public.cafe_members (user_id); create index on public.cafe_member_stores (store_id);
create index on public.cafe_coffees (org_id); create index on public.cafe_stock (coffee_id); create index on public.cafe_recipes (store_id); create index on public.cafe_recipes (coffee_id);
create index on public.cafe_shots (recipe_id, ts desc); create index on public.cafe_shots (store_id, ts desc); create index on public.cafe_shots (ts); create index on public.cafe_shots (member_id);

-- what the person who is logged in may reach. boss = only where they are manager (or owner)
create function public.cafe_my_orgs(boss boolean) returns setof uuid language sql stable security definer set search_path to '' as $f$
  select o.id from public.cafe_orgs o where public.is_admin()
  union select m.org_id from public.cafe_members m where m.user_id = auth.uid() and (not boss or m.role = 'manager') $f$;
create function public.cafe_my_stores(boss boolean) returns setof uuid language sql stable security definer set search_path to '' as $f$
  select s.id from public.cafe_stores s where s.org_id in (select public.cafe_my_orgs(true))
  union select ms.store_id from public.cafe_member_stores ms join public.cafe_members m on m.id = ms.member_id where m.user_id = auth.uid() and not boss $f$;
create function public.cafe_my_bars(boss boolean) returns setof uuid language sql stable security definer set search_path to '' as $f$
  select b.id from public.cafe_bars b where b.store_id in (select public.cafe_my_stores(boss)) $f$;
-- "is this me?" The owner may act as anyone, for testing
create function public.cafe_is_me(m uuid) returns boolean language sql stable security definer set search_path to '' as $f$
  select public.is_admin() or exists (select 1 from public.cafe_members x where x.id = m and x.user_id = auth.uid()) $f$;
-- people of a store: the barista sees colleagues of their own stores, and the managers
create function public.cafe_my_people() returns setof uuid language sql stable security definer set search_path to '' as $f$
  select m.id from public.cafe_members m where m.org_id in (select public.cafe_my_orgs(true)) or m.user_id = auth.uid() or (m.role = 'manager' and m.org_id in (select public.cafe_my_orgs(false)))
  union select ms.member_id from public.cafe_member_stores ms where ms.store_id in (select public.cafe_my_stores(false)) $f$;

do $d$ declare t text; begin foreach t in array array['orgs','stores','bars','grinders','members','member_stores','coffees','stock','recipes','shots','shifts'] loop
  execute format('alter table public.cafe_%s enable row level security', t); execute format('revoke all on public.cafe_%s from anon, authenticated', t); execute format('grant select, delete on public.cafe_%s to authenticated', t); end loop; end $d$;
-- columns that are left out can't be sent by the page: user_id (a login), ts (a made-up time), is_test
grant insert (name), update (name) on public.cafe_orgs to authenticated;
grant insert (org_id, name), update (name) on public.cafe_stores to authenticated;
grant insert (store_id, name, machine), update (name, machine) on public.cafe_bars to authenticated;
grant insert (bar_id, name, step, low_fine), update (name, step, low_fine) on public.cafe_grinders to authenticated;
grant insert (org_id, name, role), update (name) on public.cafe_members to authenticated;
grant insert (member_id, store_id, org_id) on public.cafe_member_stores to authenticated;
grant insert (org_id, name, roast), update (name, roast) on public.cafe_coffees to authenticated;
grant insert (store_id, coffee_id, org_id, status), update (status) on public.cafe_stock to authenticated;
grant insert (org_id, store_id, bar_id, coffee_id, grinder_id, dose, yield, secs, grind), update (grinder_id, dose, yield, secs, grind, set_at, on_bar) on public.cafe_recipes to authenticated;
grant insert (recipe_id, store_id, member_id, dose, yield, secs, grind, taste, note, roasted, batch) on public.cafe_shots to authenticated;
grant insert (store_id, member_id, day) on public.cafe_shifts to authenticated;

create policy see on public.cafe_orgs for select to authenticated using (id in (select public.cafe_my_orgs(false)) or (select public.is_admin()));
create policy own on public.cafe_orgs for insert to authenticated with check ((select public.is_admin()));
create policy ren on public.cafe_orgs for update to authenticated using ((select public.is_admin()));
create policy del on public.cafe_orgs for delete to authenticated using ((select public.is_admin()));
create policy see on public.cafe_stores for select to authenticated using (id in (select public.cafe_my_stores(false)) or org_id in (select public.cafe_my_orgs(true)));
create policy add on public.cafe_stores for insert to authenticated with check (org_id in (select public.cafe_my_orgs(true)));
create policy upd on public.cafe_stores for update to authenticated using (org_id in (select public.cafe_my_orgs(true)));
create policy del on public.cafe_stores for delete to authenticated using (org_id in (select public.cafe_my_orgs(true)));
create policy see on public.cafe_bars for select to authenticated using (store_id in (select public.cafe_my_stores(false)));
create policy add on public.cafe_bars for insert to authenticated with check (store_id in (select public.cafe_my_stores(true)));
create policy upd on public.cafe_bars for update to authenticated using (store_id in (select public.cafe_my_stores(true)));
create policy del on public.cafe_bars for delete to authenticated using (store_id in (select public.cafe_my_stores(true)));
create policy see on public.cafe_grinders for select to authenticated using (bar_id in (select public.cafe_my_bars(false)));
create policy add on public.cafe_grinders for insert to authenticated with check (bar_id in (select public.cafe_my_bars(true)));
create policy upd on public.cafe_grinders for update to authenticated using (bar_id in (select public.cafe_my_bars(true)));
create policy del on public.cafe_grinders for delete to authenticated using (bar_id in (select public.cafe_my_bars(true)));
create policy see on public.cafe_members for select to authenticated using (id in (select public.cafe_my_people()) or org_id in (select public.cafe_my_orgs(true)));
create policy add on public.cafe_members for insert to authenticated with check (org_id in (select public.cafe_my_orgs(true)) and (role = 'barista' or (select public.is_admin())));
create policy upd on public.cafe_members for update to authenticated using (org_id in (select public.cafe_my_orgs(true)) and (role = 'barista' or (select public.is_admin())));
create policy del on public.cafe_members for delete to authenticated using (org_id in (select public.cafe_my_orgs(true)) and (role = 'barista' or (select public.is_admin())));
create policy see on public.cafe_member_stores for select to authenticated using (store_id in (select public.cafe_my_stores(false)));
create policy add on public.cafe_member_stores for insert to authenticated with check (org_id in (select public.cafe_my_orgs(true)));
create policy del on public.cafe_member_stores for delete to authenticated using (org_id in (select public.cafe_my_orgs(true)));
create policy see on public.cafe_coffees for select to authenticated using (org_id in (select public.cafe_my_orgs(false)));
create policy add on public.cafe_coffees for insert to authenticated with check (org_id in (select public.cafe_my_orgs(false)));
create policy upd on public.cafe_coffees for update to authenticated using (org_id in (select public.cafe_my_orgs(true)));
create policy del on public.cafe_coffees for delete to authenticated using (org_id in (select public.cafe_my_orgs(true)));
create policy see on public.cafe_stock for select to authenticated using (store_id in (select public.cafe_my_stores(false)));
create policy add on public.cafe_stock for insert to authenticated with check (store_id in (select public.cafe_my_stores(true)));
create policy upd on public.cafe_stock for update to authenticated using (store_id in (select public.cafe_my_stores(true)));
create policy del on public.cafe_stock for delete to authenticated using (store_id in (select public.cafe_my_stores(true)));
create policy see on public.cafe_recipes for select to authenticated using (store_id in (select public.cafe_my_stores(false)));
create policy add on public.cafe_recipes for insert to authenticated with check (store_id in (select public.cafe_my_stores(false)));
create policy upd on public.cafe_recipes for update to authenticated using (store_id in (select public.cafe_my_stores(false)));
create policy del on public.cafe_recipes for delete to authenticated using (store_id in (select public.cafe_my_stores(true)));
create policy see on public.cafe_shots for select to authenticated using (store_id in (select public.cafe_my_stores(false)));
create policy add on public.cafe_shots for insert to authenticated with check (store_id in (select public.cafe_my_stores(false)) and member_id is not null and (select public.cafe_is_me(member_id)));
create policy del on public.cafe_shots for delete to authenticated using (store_id in (select public.cafe_my_stores(false)) and member_id is not null and public.cafe_is_me(member_id));
create policy see on public.cafe_shifts for select to authenticated using (store_id in (select public.cafe_my_stores(false)));
create policy add on public.cafe_shifts for insert to authenticated with check (store_id in (select public.cafe_my_stores(false)));
create policy del on public.cafe_shifts for delete to authenticated using (store_id in (select public.cafe_my_stores(false)));

-- names go after 90 days. Runs with every saved shot, so it needs no timer
create function public.cafe_forget() returns trigger language plpgsql security definer set search_path to '' as $f$ begin
  update public.cafe_shots set member_id = null where ts < now() - interval '90 days' and member_id is not null;
  delete from public.cafe_shifts where day < current_date - 90; return null; end $f$;
create trigger cafe_forget after insert on public.cafe_shots for each statement execute function public.cafe_forget();

-- a made-up café to try things in. Only the owner can make it; made again, it starts fresh
create function public.cafe_make_test() returns uuid language plpgsql security definer set search_path to '' as $f$
declare o uuid; s1 uuid; s2 uuid; b1 uuid; b2 uuid; g1 uuid; g2 uuid; g3 uuid; m0 uuid; m uuid[]; c1 uuid; c2 uuid; c3 uuid; c4 uuid; c5 uuid; r1 uuid; r2 uuid; r3 uuid; r4 uuid; n text; x uuid;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  delete from public.cafe_orgs where is_test;
  insert into public.cafe_orgs (name, is_test) values ('Test Café', true) returning id into o;
  insert into public.cafe_stores (org_id, name) values (o, 'Centre') returning id into s1;
  insert into public.cafe_stores (org_id, name) values (o, 'Station') returning id into s2;
  insert into public.cafe_bars (store_id, name, machine) values (s1, 'Main bar', 'La Marzocco Linea PB') returning id into b1;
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
  insert into public.cafe_stock (store_id, coffee_id, org_id, status) values (s1, c4, o, 'stock'), (s1, c5, o, 'soon'), (s2, c5, o, 'soon');
  insert into public.cafe_recipes (org_id, store_id, bar_id, coffee_id, grinder_id, dose, yield, secs, grind, set_at) values (o, s1, b1, c1, g1, 18, 36, 28, 2.4, now() - interval '9 days') returning id into r1;
  insert into public.cafe_recipes (org_id, store_id, bar_id, coffee_id, grinder_id, dose, yield, secs, grind, set_at) values (o, s1, b1, c2, g2, 18, 40, 27, 1.6, now() - interval '5 days') returning id into r2;
  insert into public.cafe_recipes (org_id, store_id, bar_id, coffee_id, grinder_id, dose, yield, secs, grind) values (o, s1, b1, c3, g2, 18, 38, 28, 1.8) returning id into r3;
  insert into public.cafe_recipes (org_id, store_id, bar_id, coffee_id, grinder_id, dose, yield, secs, grind, set_at) values (o, s2, b2, c1, g3, 18, 36, 28, 42, now() - interval '9 days') returning id into r4;
  insert into public.cafe_shots (recipe_id, store_id, member_id, ts, dose, yield, secs, grind, taste, note) values
    (r1, s1, m[1], now() - interval '26 hours', 18, 36, 28, 2.4, 0, null), (r1, s1, m[2], now() - interval '25 hours', 18, 36, 27, 2.4, 0, null),
    (r1, s1, m[3], now() - interval '24 hours', 18, 36, 26, 2.4, -1, null), (r2, s1, m[1], now() - interval '26 hours', 18, 40, 27, 1.6, 0, 'Lovely, floral'),
    (r2, s1, m[2], now() - interval '25 hours', 18, 41, 27, 1.6, 0, null), (r1, s1, m[1], now() - interval '20 minutes', 18, 36, 24, 2.4, -1, null),
    (r3, s1, m[1], now() - interval '3 hours', 18, 38, 20, 2.0, -2, 'Ran very fast'), (r3, s1, m[2], now() - interval '10 minutes', 18, 38, 23, 1.8, -1, null),
    (r4, s2, m[4], now() - interval '15 minutes', 18, 36, 28, 42, 0, null);
  update public.cafe_shots s set roasted = current_date - case when s.recipe_id in (r1, r4) then 12 else 8 end, batch = case when s.recipe_id in (r1, r4) then 'HB-214' end where s.store_id in (s1, s2);
  return o; end $f$;

revoke all on function public.cafe_my_orgs(boolean), public.cafe_my_stores(boolean), public.cafe_my_bars(boolean), public.cafe_is_me(uuid), public.cafe_my_people(), public.cafe_forget(), public.cafe_make_test() from public, anon, authenticated;
grant execute on function public.cafe_my_orgs(boolean), public.cafe_my_stores(boolean), public.cafe_my_bars(boolean), public.cafe_is_me(uuid), public.cafe_my_people(), public.cafe_make_test() to authenticated;

-- Undo everything:
-- drop table public.cafe_shifts, public.cafe_shots, public.cafe_recipes, public.cafe_stock, public.cafe_coffees, public.cafe_member_stores, public.cafe_members, public.cafe_grinders, public.cafe_bars, public.cafe_stores, public.cafe_orgs cascade;
-- drop function public.cafe_make_test(), public.cafe_forget(), public.cafe_my_people(), public.cafe_is_me(uuid), public.cafe_my_bars(boolean), public.cafe_my_stores(boolean), public.cafe_my_orgs(boolean);
