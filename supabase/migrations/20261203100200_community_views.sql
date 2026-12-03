-- Back To Eden on Supabase: read models for the Community Kitchen.
--
-- The NestJS server built the feed (with counts) and the moderation lists in
-- SQL; these views and one function do the same in the database. Views use
-- security_invoker, so the caller's own row level security still applies:
-- a view can never show more than the tables behind it would.

-- The feed with its counts. "Most loved" sorts by score: a "cooked this"
-- counts double, as before.
create view public.feed_posts
with (security_invoker = true) as
select
  p.id, p.author_id, p.author_name, p.title, p.description, p.servings,
  p.prep_time, p.cook_time, p.total_cost_zar, p.image_path, p.status,
  p.created_at, p.removed_at,
  (select count(*) from public.reactions r where r.post_id = p.id and r.kind = 'like')::int   as like_count,
  (select count(*) from public.reactions r where r.post_id = p.id and r.kind = 'cooked')::int as cooked_count,
  (select count(*) from public.comments c where c.post_id = p.id and c.removed_at is null)::int as comment_count,
  ((select count(*) from public.reactions r where r.post_id = p.id and r.kind = 'like')
   + 2 * (select count(*) from public.reactions r where r.post_id = p.id and r.kind = 'cooked'))::int as score
from public.posts p;

grant select on public.feed_posts to anon, authenticated;

-- Open reports with what was reported, for the moderators' desk. Only
-- moderators can read reports at all (rule on public.reports).
create view public.open_reports
with (security_invoker = true) as
select
  r.id, r.target_type, r.target_id, r.reason, r.created_at,
  case r.target_type
    when 'post' then (select p.title from public.posts p where p.id = r.target_id)
    else (select c.body from public.comments c where c.id = r.target_id)
  end as target_summary,
  case r.target_type
    when 'post' then (select p.author_name from public.posts p where p.id = r.target_id)
    else (select c.author_name from public.comments c where c.id = r.target_id)
  end as target_author
from public.reports r
where r.resolved_at is null;

grant select on public.open_reports to authenticated;

-- What the side menu needs: is this person a moderator, and how much is
-- waiting. Counts are only given to moderators.
create or replace function public.community_overview()
returns json
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.is_admin() then
    return json_build_object('isAdmin', false, 'pendingCount', 0, 'reportCount', 0);
  end if;
  return json_build_object(
    'isAdmin', true,
    'pendingCount', (select count(*) from public.posts where status = 'pending' and removed_at is null),
    'reportCount', (select count(*) from public.reports where resolved_at is null));
end;
$$;

grant execute on function public.community_overview() to anon, authenticated;
