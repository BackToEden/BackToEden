-- Security rule tests: run with `npx supabase test db` (local Supabase).
--
-- Each test acts as a real person (guest, member, moderator) through the
-- same roles the apps use, and checks what they can and cannot see or do.
-- Phase 1 gate: every test passes, especially "no member sees another's
-- data".

begin;
create extension if not exists pgtap with schema extensions;

select plan(30);

-- ---------------------------------------------------------------------------
-- People
-- ---------------------------------------------------------------------------
-- Alice and Bob accepted the privacy policy at sign-up; Carol did not;
-- Mo is a moderator.
insert into auth.users (id, email, aud, role, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'alice@example.com', 'authenticated', 'authenticated', '{"name":"Alice","policy_version":"2026-11-23"}'),
  ('22222222-2222-2222-2222-222222222222', 'bob@example.com',   'authenticated', 'authenticated', '{"name":"Bob","policy_version":"2026-11-23"}'),
  ('33333333-3333-3333-3333-333333333333', 'carol@example.com', 'authenticated', 'authenticated', '{"name":"Carol"}'),
  ('44444444-4444-4444-4444-444444444444', 'mo@example.com',    'authenticated', 'authenticated', '{"name":"Mo","policy_version":"2026-11-23"}');
update public.profiles set is_admin = true where id = '44444444-4444-4444-4444-444444444444';

-- Switching person: back to the admin role, set who is signed in, then
-- become that API role. (One API role cannot switch to another directly.)
create function pg_temp.claims(uid text) returns void language sql as $$
  select set_config('request.jwt.claims',
    case when uid is null then '{"role":"anon"}' else json_build_object('sub', uid, 'role', 'authenticated')::text end, true);
$$;

-- 1
select is((select count(*)::int from public.profiles where id in ('11111111-1111-1111-1111-111111111111','22222222-2222-2222-2222-222222222222','33333333-3333-3333-3333-333333333333','44444444-4444-4444-4444-444444444444')), 4, 'every new user gets a profile');
-- 2
select is((select policy_version from public.profiles where name = 'Carol'), null, 'no consent recorded without the tick');

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
reset role; select pg_temp.claims('22222222-2222-2222-2222-222222222222'); set local role authenticated;
-- 3
select is((select count(*)::int from public.profiles), 1, 'a member sees only their own profile');
-- 4
select throws_ok(
  $$ update public.profiles set is_admin = true where id = '22222222-2222-2222-2222-222222222222' $$,
  '42501', null, 'a member cannot make themselves a moderator');
-- 5
select throws_ok(
  $$ update public.profiles set policy_version = '2026-11-23' $$,
  '42501', null, 'consent cannot be faked by editing the profile');
-- 6
select lives_ok(
  $$ update public.profiles set name = 'Bobby' where id = '22222222-2222-2222-2222-222222222222' $$,
  'a member can change their own name');

-- ---------------------------------------------------------------------------
-- Posts and moderation
-- ---------------------------------------------------------------------------
reset role; select pg_temp.claims('33333333-3333-3333-3333-333333333333'); set local role authenticated;
-- 7
select throws_ok(
  $$ select public.create_post('Pap', '', 4, '', '', 10, null, '[{"name":"Mabele","amount":"300 g","costZar":9.6}]', '["Cook it"]') $$,
  '42501', null, 'a member who has not accepted the policy cannot post');
-- 8
select lives_ok($$ select public.accept_privacy_policy('2026-11-23') $$, 'accepting the current policy works');
-- 9
select throws_ok($$ select public.accept_privacy_policy('2020-01-01') $$, 'P0001', null, 'an old policy version is refused');

reset role; select pg_temp.claims('11111111-1111-1111-1111-111111111111'); set local role authenticated;
select public.create_post('Mabele porridge', 'Breakfast', 4, '5 min', '15 min', 12.5, null,
  '[{"name":"Mabele","amount":"300 g","costZar":9.6},{"name":"Milk","amount":"250 ml","costZar":2.9}]',
  '["Boil water","Stir in mabele"]');
-- 10
select is((select status from public.posts where title = 'Mabele porridge'), 'pending', 'a new recipe waits for review');
-- 11
select is((select author_name from public.posts where title = 'Mabele porridge'), 'Alice', 'the author name comes from the profile, not the request');
-- 12
select is((select count(*)::int from public.post_ingredients), 2, 'ingredients are saved with the recipe');
-- 13
select lives_ok($$ update public.posts set status = 'approved' where title = 'Mabele porridge' $$, 'an author''s approve attempt does not error');
-- 14
select is((select status from public.posts where title = 'Mabele porridge'), 'pending', '...but changes nothing: authors cannot approve');
-- 15
select throws_ok(
  $$ insert into public.posts (title, author_id, author_name) values ('Spoof', '22222222-2222-2222-2222-222222222222', 'Bob') $$,
  '42501', null, 'nobody can set the author directly');

reset role; select pg_temp.claims('22222222-2222-2222-2222-222222222222'); set local role authenticated;
-- 16
select is((select count(*)::int from public.posts), 0, 'another member cannot see a pending recipe');
reset role; select pg_temp.claims(null); set local role anon;
-- 17
select is((select count(*)::int from public.posts), 0, 'a guest cannot see a pending recipe');
-- 18
select throws_ok(
  $$ insert into public.posts (title) values ('Guest post') $$,
  '42501', null, 'a guest cannot post');

reset role; select pg_temp.claims('44444444-4444-4444-4444-444444444444'); set local role authenticated;
update public.posts set status = 'approved' where title = 'Mabele porridge';
-- 19
select is((select reviewed_by from public.posts where title = 'Mabele porridge'),
  '44444444-4444-4444-4444-444444444444'::uuid, 'a moderator approves, and who approved is recorded');

reset role; select pg_temp.claims(null); set local role anon;
-- 20
select is((select count(*)::int from public.posts), 1, 'a guest sees approved recipes');

reset role; select pg_temp.claims('11111111-1111-1111-1111-111111111111'); set local role authenticated;
-- 21
select throws_ok(
  $$ insert into public.post_ingredients (post_id, position, name) select id, 5, 'Sugar' from public.posts where title = 'Mabele porridge' $$,
  '42501', null, 'an approved recipe cannot be changed behind the moderator''s back');

-- ---------------------------------------------------------------------------
-- Comments and reports
-- ---------------------------------------------------------------------------
reset role; select pg_temp.claims('22222222-2222-2222-2222-222222222222'); set local role authenticated;
insert into public.comments (post_id, body) select id, 'Lovely!' from public.posts where title = 'Mabele porridge';
-- 22
select is((select author_id from public.comments limit 1), '22222222-2222-2222-2222-222222222222'::uuid, 'a comment is always signed by its real author');
delete from public.posts;
reset role;
-- 23
select is((select count(*)::int from public.posts), 1, 'a member cannot delete someone else''s recipe');
select pg_temp.claims('22222222-2222-2222-2222-222222222222'); set local role authenticated;
insert into public.reports (target_type, target_id, reason) select 'post', id, 'Test report' from public.posts limit 1;
-- 24
select is((select count(*)::int from public.reports), 0, 'reporters cannot read reports (nobody but moderators can)');
reset role; select pg_temp.claims('44444444-4444-4444-4444-444444444444'); set local role authenticated;
-- 25
select is((select count(*)::int from public.reports), 1, 'moderators see reports');

-- ---------------------------------------------------------------------------
-- Fasting history (health information)
-- ---------------------------------------------------------------------------
reset role; select pg_temp.claims('11111111-1111-1111-1111-111111111111'); set local role authenticated;
insert into public.fasting_sessions (schedule_id, target_hours) values ('16-8', 16);
-- 26
select throws_ok(
  $$ insert into public.fasting_sessions (schedule_id, target_hours) values ('16-8', 16) $$,
  '23505', null, 'only one fast can run at a time');
-- 27
select throws_ok(
  $$ insert into public.fasting_sessions (schedule_id, target_hours) values ('20-4', 20) $$,
  '23514', null, 'fasts longer than 16 hours are refused');

reset role; select pg_temp.claims('22222222-2222-2222-2222-222222222222'); set local role authenticated;
-- 28
select is((select count(*)::int from public.fasting_sessions), 0, 'NO MEMBER SEES ANOTHER''S FASTING HISTORY');
reset role; select pg_temp.claims('44444444-4444-4444-4444-444444444444'); set local role authenticated;
-- 29
select is((select count(*)::int from public.fasting_sessions), 0, 'not even a moderator sees someone''s fasting history');

-- ---------------------------------------------------------------------------
-- Payments are server-only
-- ---------------------------------------------------------------------------
reset role; select pg_temp.claims('11111111-1111-1111-1111-111111111111'); set local role authenticated;
-- 30
select throws_ok($$ select * from public.payments $$, '42501', null, 'payment records cannot be read from an app');

select * from finish();
rollback;
