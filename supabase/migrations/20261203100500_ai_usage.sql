-- A ceiling on paid AI (Gemini) calls per day (UTC), across recipe ideas and
-- translations, so a bug or an abuser cannot run up an unbounded bill. The
-- old server kept this count in memory; here it survives restarts.
-- Used only by the recipe-suggest and translate Edge Functions.
create table public.ai_usage (
  day   date primary key,
  calls integer not null default 0
);
alter table public.ai_usage enable row level security;
-- No rules: the apps cannot read or write it.

-- Reserves one model call. False when today's ceiling is reached.
create or replace function public.take_model_call(p_limit integer)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  used integer;
begin
  insert into public.ai_usage (day, calls) values ((now() at time zone 'utc')::date, 1)
  on conflict (day) do update set calls = public.ai_usage.calls + 1
  returning calls into used;
  return used <= p_limit;
end;
$$;

revoke all on function public.take_model_call(integer) from public, anon, authenticated;
grant execute on function public.take_model_call(integer) to service_role;

-- ---------------------------------------------------------------------------
-- Keep the "start from nothing" rule for everything added after the security
-- migration: Supabase's default privileges would otherwise give the API roles
-- full rights on new tables and views (row level security still blocked the
-- rows, but grants should say the same thing).
-- ---------------------------------------------------------------------------
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on functions from public, anon, authenticated;

revoke all on public.ai_usage from anon, authenticated;
revoke all on public.feed_posts, public.open_reports from anon, authenticated;
grant select on public.feed_posts to anon, authenticated;
grant select on public.open_reports to authenticated;
revoke all on function public.fasting_totals() from public, anon;
grant execute on function public.fasting_totals() to authenticated;
revoke all on function public.community_overview() from public;
grant execute on function public.community_overview() to anon, authenticated;
