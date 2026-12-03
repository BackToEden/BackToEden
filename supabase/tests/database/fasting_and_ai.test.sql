-- Fasting totals and the AI cost counter.
begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

insert into auth.users (id, email, aud, role, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'alice@example.com', 'authenticated', 'authenticated', '{"name":"Alice","policy_version":"2026-11-23"}'),
  ('22222222-2222-2222-2222-222222222222', 'bob@example.com',   'authenticated', 'authenticated', '{"name":"Bob","policy_version":"2026-11-23"}');
-- Alice: two finished fasts, one reaching its 16 h goal; Bob: one.
insert into public.fasting_sessions (user_id, schedule_id, target_hours, started_at, ended_at) values
  ('11111111-1111-1111-1111-111111111111', '16-8', 16, now() - interval '40 hours', now() - interval '23 hours'),
  ('11111111-1111-1111-1111-111111111111', '12-12', 12, now() - interval '20 hours', now() - interval '10 hours'),
  ('22222222-2222-2222-2222-222222222222', '14-10', 14, now() - interval '30 hours', now() - interval '15 hours');

create function pg_temp.claims(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

select pg_temp.claims('11111111-1111-1111-1111-111111111111'); set local role authenticated;
-- 1
select is((public.fasting_totals() ->> 'sessionCount')::int, 2, 'totals count only the member''s own fasts');
-- 2
select is((public.fasting_totals() ->> 'goalCount')::int, 1, 'one fast reached its goal');
-- 3
select is(round((public.fasting_totals() ->> 'longestHours')::numeric), 17::numeric, 'longest fast is 17 hours');
-- 4
select throws_ok($$ select public.take_model_call(500) $$, '42501', null, 'members cannot touch the AI cost counter');
-- 5
select throws_ok($$ select * from public.ai_usage $$, '42501', null, 'members cannot read AI usage');

reset role;
-- 6
select is((select public.take_model_call(1) and not public.take_model_call(1)), true, 'the daily ceiling stops the next call');

select * from finish();
rollback;
