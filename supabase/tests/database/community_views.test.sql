-- Community read models: the feed view and moderator tools must never show
-- more than the tables' own rules allow.
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into auth.users (id, email, aud, role, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'alice@example.com', 'authenticated', 'authenticated', '{"name":"Alice","policy_version":"2026-11-23"}'),
  ('22222222-2222-2222-2222-222222222222', 'bob@example.com',   'authenticated', 'authenticated', '{"name":"Bob","policy_version":"2026-11-23"}'),
  ('44444444-4444-4444-4444-444444444444', 'mo@example.com',    'authenticated', 'authenticated', '{"name":"Mo","policy_version":"2026-11-23"}');
update public.profiles set is_admin = true where id = '44444444-4444-4444-4444-444444444444';

create function pg_temp.claims(uid text) returns void language sql as $$
  select set_config('request.jwt.claims',
    case when uid is null then '{"role":"anon"}' else json_build_object('sub', uid, 'role', 'authenticated')::text end, true);
$$;

select pg_temp.claims('11111111-1111-1111-1111-111111111111'); set local role authenticated;
select public.create_post('Pending pap', '', 4, '', '', 10, null, '[{"name":"Mabele","amount":"300 g","costZar":9.6}]', '["Cook"]');

reset role; select pg_temp.claims(null); set local role anon;
-- 1
select is((select count(*)::int from public.feed_posts), 0, 'the feed view hides pending recipes from guests');
-- 2
select is((select (public.community_overview() ->> 'isAdmin')::boolean), false, 'a guest is not a moderator');

reset role; select pg_temp.claims('22222222-2222-2222-2222-222222222222'); set local role authenticated;
-- 3
select is((select count(*)::int from public.feed_posts), 0, 'the feed view hides someone else''s pending recipe');
-- 4
select is((select (public.community_overview() ->> 'pendingCount')::int), 0, 'members get no moderation counts');
-- 5
insert into public.reports (target_type, target_id, reason) values ('post', gen_random_uuid(), 'Testing');
select is((select count(*)::int from public.open_reports), 0, 'members cannot read the reports desk (even their own report)');

reset role; select pg_temp.claims('44444444-4444-4444-4444-444444444444'); set local role authenticated;
-- 6
select is((select (public.community_overview() ->> 'pendingCount')::int), 1, 'a moderator sees one recipe waiting');
update public.posts set status = 'approved';
insert into public.reactions (post_id, kind) select id, 'cooked' from public.posts;
-- 7
select is((select score from public.feed_posts limit 1), 2, '"cooked this" counts double in Most loved');

reset role; select pg_temp.claims(null); set local role anon;
-- 8
select is((select cooked_count from public.feed_posts limit 1), 1, 'guests see the counts on approved recipes');

select * from finish();
rollback;
