-- Back To Eden on Supabase: who may read and write what.
--
-- The web and phone apps talk to the database directly, so these rules ARE
-- the access control: they replace the NestJS guards (auth.guard.ts,
-- admin.guard.ts), the per-route checks and the in-memory rate limits.
--
-- Rules of thumb used throughout:
--   * anon        = a guest (signed out). May read the public feed only.
--   * authenticated = a signed-in member. Writes need the current privacy
--                     policy accepted (public.has_consented()).
--   * service_role  = the Edge Functions. Bypasses RLS; never in an app.
--   * Who wrote a row is set by a trigger from auth.uid(), never trusted from
--     the request, so nobody can post or react as someone else.
--
-- Every rule here is covered by supabase/tests/database/*.test.sql.

-- ---------------------------------------------------------------------------
-- Start from nothing: the API roles get only the grants listed below
-- ---------------------------------------------------------------------------

revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = (select auth.uid())), false)
$$;

create or replace function public.has_consented()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(
    (select p.policy_version = public.current_policy_version()
       from public.profiles p where p.id = (select auth.uid())),
    false)
$$;

-- Same limits as community.controller.ts: per member per hour. Moderators
-- are exempt. Rows older than a day are cleared as we go.
create or replace function public.enforce_rate_limit(p_action text, p_max integer, p_window interval)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  recent integer;
begin
  if uid is null or public.is_admin() then
    return;
  end if;
  select count(*) into recent
    from public.rate_limits r
   where r.user_id = uid and r.action = p_action and r.at > now() - p_window;
  if recent >= p_max then
    raise exception 'Too many attempts. Please try again later.' using errcode = 'P0001', hint = 'rate_limited';
  end if;
  insert into public.rate_limits (user_id, action) values (uid, p_action);
  delete from public.rate_limits r where r.user_id = uid and r.at < now() - interval '1 day';
end;
$$;

-- ---------------------------------------------------------------------------
-- Accounts
-- ---------------------------------------------------------------------------

-- Every new Auth user gets a profile. The app sends the name and, when the
-- consent box was ticked, the policy version, as sign-up metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  display_name text := left(btrim(coalesce(meta ->> 'name', '')), 80);
  accepted boolean := (meta ->> 'policy_version') = public.current_policy_version();
begin
  if display_name = '' then
    display_name := left(split_part(coalesce(new.email, 'Member'), '@', 1), 80);
  end if;
  insert into public.profiles (id, name, locale, policy_version, policy_accepted_at)
  values (
    new.id,
    display_name,
    left(coalesce(nullif(meta ->> 'locale', ''), 'en'), 8),
    case when accepted then public.current_policy_version() end,
    case when accepted then now() end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Accepting the (new) privacy policy: the only way to set the consent fields.
create or replace function public.accept_privacy_policy(p_version text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Sign in first.' using errcode = '42501';
  end if;
  if p_version is distinct from public.current_policy_version() then
    raise exception 'That is not the current privacy policy. Please reload and accept the latest version.' using errcode = 'P0001';
  end if;
  update public.profiles
     set policy_version = p_version, policy_accepted_at = now()
   where id = (select auth.uid());
end;
$$;

create policy "profiles: members read their own, moderators read all"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_admin());

create policy "profiles: members edit their own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

grant select on public.profiles to authenticated;
-- Only these two columns: is_admin and the consent fields cannot be changed from an app.
grant update (name, locale) on public.profiles to authenticated;

create policy "memberships: members read their own"
  on public.memberships for select to authenticated
  using (user_id = (select auth.uid()));
grant select on public.memberships to authenticated;
-- checkouts and payments: no rules, so only the billing Edge Functions see them.

-- ---------------------------------------------------------------------------
-- Community Kitchen: posts
-- ---------------------------------------------------------------------------

create or replace function public.posts_before_insert()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    return new; -- service role (seeding, Edge Functions): trusted as sent
  end if;
  perform public.enforce_rate_limit('post', 10, interval '1 hour');
  new.author_id := uid;
  new.author_name := (select p.name from public.profiles p where p.id = uid);
  new.created_at := now();
  new.removed_at := null;
  if public.is_admin() then
    -- Moderators' recipes are official and skip the queue.
    new.status := 'approved';
    new.reviewed_at := now();
    new.reviewed_by := uid;
  else
    new.status := 'pending';
    new.reviewed_at := null;
    new.reviewed_by := null;
  end if;
  return new;
end;
$$;

create trigger posts_before_insert
  before insert on public.posts
  for each row execute function public.posts_before_insert();

-- Moderators approve, reject or remove; record who and when.
create or replace function public.posts_before_update()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    return new;
  end if;
  if new.status is distinct from old.status then
    new.reviewed_at := now();
    new.reviewed_by := (select auth.uid());
  end if;
  return new;
end;
$$;

create trigger posts_before_update
  before update on public.posts
  for each row execute function public.posts_before_update();

create policy "posts: everyone reads approved posts; authors their own; moderators all"
  on public.posts for select to anon, authenticated
  using (
    (status = 'approved' and removed_at is null)
    or author_id = (select auth.uid())
    or public.is_admin()
  );

create policy "posts: members share recipes (photo in their own folder)"
  on public.posts for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and public.has_consented()
    and (image_path is null or image_path like (select auth.uid())::text || '/%')
  );

create policy "posts: moderators review"
  on public.posts for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "posts: authors and moderators delete"
  on public.posts for delete to authenticated
  using (author_id = (select auth.uid()) or public.is_admin());

grant select on public.posts to anon, authenticated;
grant insert (title, description, servings, prep_time, cook_time, total_cost_zar, image_path) on public.posts to authenticated;
grant update (status, removed_at) on public.posts to authenticated;
grant delete on public.posts to authenticated;

-- Ingredients and steps: readable with their post; written by the post's
-- author while it is still waiting for review (so an approved recipe cannot
-- be changed behind the moderator's back).
create policy "post_ingredients: readable with the post"
  on public.post_ingredients for select to anon, authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));
create policy "post_ingredients: written with a new post"
  on public.post_ingredients for insert to authenticated
  with check (exists (
    select 1 from public.posts p
     where p.id = post_id and p.author_id = (select auth.uid())
       and (p.status = 'pending' or public.is_admin())
       and p.created_at > now() - interval '10 minutes'));

create policy "post_steps: readable with the post"
  on public.post_steps for select to anon, authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));
create policy "post_steps: written with a new post"
  on public.post_steps for insert to authenticated
  with check (exists (
    select 1 from public.posts p
     where p.id = post_id and p.author_id = (select auth.uid())
       and (p.status = 'pending' or public.is_admin())
       and p.created_at > now() - interval '10 minutes'));

grant select on public.post_ingredients, public.post_steps to anon, authenticated;
grant insert on public.post_ingredients, public.post_steps to authenticated;

-- One call shares a whole recipe (post + ingredients + steps) or nothing.
-- Runs as the caller, so every rule above still applies.
create or replace function public.create_post(
  p_title text,
  p_description text,
  p_servings integer,
  p_prep_time text,
  p_cook_time text,
  p_total_cost_zar numeric,
  p_image_path text,
  p_ingredients jsonb,
  p_steps jsonb
)
returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  new_id uuid;
  n_ingredients integer := coalesce(jsonb_array_length(p_ingredients), 0);
  n_steps integer := coalesce(jsonb_array_length(p_steps), 0);
begin
  if n_ingredients < 1 then
    raise exception 'Add at least one ingredient.' using errcode = 'P0001';
  end if;
  if n_ingredients > 30 then
    raise exception 'A recipe can list at most 30 ingredients.' using errcode = 'P0001';
  end if;
  if n_steps < 1 then
    raise exception 'Add at least one step.' using errcode = 'P0001';
  end if;
  if n_steps > 30 then
    raise exception 'A recipe can have at most 30 steps.' using errcode = 'P0001';
  end if;

  insert into public.posts (title, description, servings, prep_time, cook_time, total_cost_zar, image_path)
  values (btrim(p_title), btrim(coalesce(p_description, '')), coalesce(p_servings, 4),
          btrim(coalesce(p_prep_time, '')), btrim(coalesce(p_cook_time, '')),
          coalesce(p_total_cost_zar, 0), nullif(p_image_path, ''))
  returning id into new_id;

  insert into public.post_ingredients (post_id, position, name, amount, cost_zar)
  select new_id, (i.ord - 1)::integer, btrim(i.item ->> 'name'),
         btrim(coalesce(i.item ->> 'amount', '')), coalesce((i.item ->> 'costZar')::numeric, 0)
    from jsonb_array_elements(p_ingredients) with ordinality as i(item, ord);

  insert into public.post_steps (post_id, position, body)
  select new_id, (s.ord - 1)::integer, btrim(s.step #>> '{}')
    from jsonb_array_elements(p_steps) with ordinality as s(step, ord);

  return new_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Community Kitchen: reactions, comments, reports
-- ---------------------------------------------------------------------------

create or replace function public.reactions_before_insert()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    return new;
  end if;
  perform public.enforce_rate_limit('reaction', 300, interval '1 hour');
  new.user_id := (select auth.uid());
  new.created_at := now();
  return new;
end;
$$;

create trigger reactions_before_insert
  before insert on public.reactions
  for each row execute function public.reactions_before_insert();

create policy "reactions: everyone reads them on visible posts"
  on public.reactions for select to anon, authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));
create policy "reactions: members react to approved posts"
  on public.reactions for insert to authenticated
  with check (
    user_id = (select auth.uid()) and public.has_consented()
    and exists (select 1 from public.posts p where p.id = post_id and p.status = 'approved' and p.removed_at is null));
create policy "reactions: members undo their own"
  on public.reactions for delete to authenticated
  using (user_id = (select auth.uid()));

grant select on public.reactions to anon, authenticated;
grant insert (post_id, kind), delete on public.reactions to authenticated;

create or replace function public.comments_before_insert()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    return new;
  end if;
  perform public.enforce_rate_limit('comment', 60, interval '1 hour');
  new.author_id := uid;
  new.author_name := (select p.name from public.profiles p where p.id = uid);
  new.body := btrim(new.body);
  new.created_at := now();
  new.removed_at := null;
  return new;
end;
$$;

create trigger comments_before_insert
  before insert on public.comments
  for each row execute function public.comments_before_insert();

create policy "comments: everyone reads them on approved posts; moderators all"
  on public.comments for select to anon, authenticated
  using (
    public.is_admin()
    or (removed_at is null
        and exists (select 1 from public.posts p where p.id = post_id and p.status = 'approved' and p.removed_at is null)));
create policy "comments: members comment on approved posts"
  on public.comments for insert to authenticated
  with check (
    author_id = (select auth.uid()) and public.has_consented()
    and exists (select 1 from public.posts p where p.id = post_id and p.status = 'approved' and p.removed_at is null));
create policy "comments: moderators remove"
  on public.comments for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "comments: authors and moderators delete"
  on public.comments for delete to authenticated
  using (author_id = (select auth.uid()) or public.is_admin());

grant select on public.comments to anon, authenticated;
grant insert (post_id, body), delete on public.comments to authenticated;
grant update (removed_at) on public.comments to authenticated;

create or replace function public.reports_before_write()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    return new;
  end if;
  if tg_op = 'INSERT' then
    perform public.enforce_rate_limit('report', 20, interval '1 hour');
    new.reporter_id := (select auth.uid());
    new.reason := coalesce(nullif(btrim(new.reason), ''), 'No reason given');
    new.created_at := now();
    new.resolved_at := null;
    new.resolved_by := null;
  elsif new.resolved_at is not null and old.resolved_at is null then
    new.resolved_by := (select auth.uid());
  end if;
  return new;
end;
$$;

create trigger reports_before_write
  before insert or update on public.reports
  for each row execute function public.reports_before_write();

-- Reporters are never shown to the people they report: only moderators read reports.
create policy "reports: moderators read"
  on public.reports for select to authenticated
  using (public.is_admin());
create policy "reports: members report"
  on public.reports for insert to authenticated
  with check (reporter_id = (select auth.uid()) and public.has_consented());
create policy "reports: moderators resolve"
  on public.reports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

grant select on public.reports to authenticated;
grant insert (target_type, target_id, reason) on public.reports to authenticated;
grant update (resolved_at) on public.reports to authenticated;

-- ---------------------------------------------------------------------------
-- Fasting Journey: strictly the member's own rows (health information)
-- ---------------------------------------------------------------------------

create or replace function public.fasting_before_insert()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    return new;
  end if;
  new.user_id := (select auth.uid());
  new.created_at := now();
  -- "I actually started earlier" may reach back at most 48 hours, never ahead.
  if new.started_at is null or new.started_at > now() then
    new.started_at := now();
  end if;
  if new.started_at < now() - interval '48 hours' then
    new.started_at := now() - interval '48 hours';
  end if;
  return new;
end;
$$;

create trigger fasting_before_insert
  before insert on public.fasting_sessions
  for each row execute function public.fasting_before_insert();

create policy "fasting_sessions: own rows only (read)"
  on public.fasting_sessions for select to authenticated
  using (user_id = (select auth.uid()));
create policy "fasting_sessions: own rows only (start)"
  on public.fasting_sessions for insert to authenticated
  with check (user_id = (select auth.uid()) and public.has_consented());
create policy "fasting_sessions: own rows only (end, note)"
  on public.fasting_sessions for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.has_consented());
create policy "fasting_sessions: own rows only (delete)"
  on public.fasting_sessions for delete to authenticated
  using (user_id = (select auth.uid()));

grant select, delete on public.fasting_sessions to authenticated;
grant insert (schedule_id, target_hours, started_at, note) on public.fasting_sessions to authenticated;
grant update (ended_at, note) on public.fasting_sessions to authenticated;

create policy "fasting_prefs: own row only"
  on public.fasting_prefs for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.has_consented());
grant select, insert, update, delete on public.fasting_prefs to authenticated;

-- ---------------------------------------------------------------------------
-- Translations: readable by all; written only by the translate Edge Function
-- grocery_rooms, rate_limits, checkouts, payments: no rules (server only)
-- ---------------------------------------------------------------------------

create policy "translations: everyone reads"
  on public.translations for select to anon, authenticated
  using (true);
grant select on public.translations to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Functions the apps may call
-- ---------------------------------------------------------------------------

grant execute on function public.current_policy_version() to anon, authenticated;
-- Guests too: the feed rules call is_admin() (it answers false for them).
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.has_consented() to authenticated;
grant execute on function public.accept_privacy_policy(text) to authenticated;
grant execute on function public.create_post(text, text, integer, text, text, numeric, text, jsonb, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- Recipe photos (Supabase Storage)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('post-photos', 'post-photos', true, 6291456, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "post-photos: members upload into their own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'post-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.has_consented());

create policy "post-photos: owners and moderators delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'post-photos'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or public.is_admin()));
