-- Fasting totals for the signed-in member (all finished fasts, not just the
-- page shown). Runs as the caller, so the "own rows only" rule applies: it
-- can never count anyone else's fasts.
create or replace function public.fasting_totals()
returns json
language sql stable security invoker set search_path = ''
as $$
  select json_build_object(
    'sessionCount', count(*),
    'goalCount', count(*) filter (where ended_at - started_at >= make_interval(secs => target_hours * 3600)),
    'totalHours', coalesce(extract(epoch from sum(ended_at - started_at)) / 3600, 0),
    'longestHours', coalesce(extract(epoch from max(ended_at - started_at)) / 3600, 0))
  from public.fasting_sessions
  where user_id = (select auth.uid()) and ended_at is not null
$$;

grant execute on function public.fasting_totals() to authenticated;
