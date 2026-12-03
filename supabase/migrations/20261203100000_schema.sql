-- Back To Eden on Supabase: tables.
--
-- Replaces the five SQLite databases of the NestJS server (backend/schema.sql).
-- Members are now Supabase Auth users (auth.users); every table refers to
-- them by uuid instead of by lower-case email.
--
-- The limits below are the same ones the server enforced in code
-- (backend/src/database/community-db.ts LIMITS, fasting-db.ts), so a row the
-- app can write is a row the old server would have accepted.
--
-- Security rules (row level security) are in the next migration. RLS is
-- switched on for every table here, so until a rule exists a table is closed.

-- ---------------------------------------------------------------------------
-- Settings the rules depend on
-- ---------------------------------------------------------------------------

-- The privacy policy version members must have accepted. Raise it (in a new
-- migration) when frontend/src/content/privacyPolicy.ts changes; every
-- member is then asked to accept again before they can write anything.
create or replace function public.current_policy_version()
returns text language sql immutable as $$ select '2026-11-23'::text $$;

-- ---------------------------------------------------------------------------
-- Accounts
-- ---------------------------------------------------------------------------

create table public.profiles (
  id                 uuid primary key references auth.users (id) on delete cascade,
  name               text not null check (char_length(name) between 1 and 80),
  locale             text not null default 'en' check (char_length(locale) <= 8),
  is_admin           boolean not null default false,
  policy_version     text,
  policy_accepted_at timestamptz,
  created_at         timestamptz not null default now()
);
comment on table public.profiles is 'One row per member. is_admin is set only by the operator in the dashboard.';

-- Premium membership, paid monthly through PayFast. Written only by the
-- billing Edge Functions (service role), after PayFast confirms a payment.
create table public.memberships (
  user_id       uuid primary key references public.profiles (id) on delete cascade,
  status        text not null check (status in ('active', 'cancelled', 'granted')),
  payfast_token text unique,
  amount_cents  integer not null check (amount_cents >= 0),
  paid_until    timestamptz not null,
  started_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.checkouts (
  ref          text primary key,
  user_id      uuid not null references public.profiles (id) on delete cascade,
  amount_cents integer not null check (amount_cents >= 0),
  created_at   timestamptz not null default now()
);
create index checkouts_user_idx on public.checkouts (user_id);

create table public.payments (
  pf_payment_id text primary key,
  user_id       uuid not null references public.profiles (id) on delete cascade,
  ref           text,
  amount_cents  integer not null,
  status        text not null check (status in ('COMPLETE', 'FAILED', 'PENDING', 'CANCELLED')),
  received_at   timestamptz not null default now()
);
create index payments_user_idx on public.payments (user_id);

-- ---------------------------------------------------------------------------
-- Community Kitchen
-- ---------------------------------------------------------------------------

create table public.posts (
  id             uuid primary key default gen_random_uuid(),
  author_id      uuid not null references public.profiles (id) on delete cascade,
  author_name    text not null check (char_length(author_name) between 1 and 80),
  title          text not null check (char_length(title) between 1 and 120),
  description    text not null default '' check (char_length(description) <= 600),
  servings       integer not null default 4 check (servings between 1 and 100),
  prep_time      text not null default '' check (char_length(prep_time) <= 40),
  cook_time      text not null default '' check (char_length(cook_time) <= 40),
  total_cost_zar numeric(10, 2) not null default 0 check (total_cost_zar >= 0),
  image_path     text check (char_length(image_path) <= 200),
  status         text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_at    timestamptz,
  reviewed_by    uuid references public.profiles (id) on delete set null,
  created_at     timestamptz not null default now(),
  removed_at     timestamptz
);
create index posts_feed_idx on public.posts (status, removed_at, created_at desc);
create index posts_author_idx on public.posts (author_id);

create table public.post_ingredients (
  post_id  uuid not null references public.posts (id) on delete cascade,
  position integer not null check (position between 0 and 29),
  name     text not null check (char_length(name) between 1 and 120),
  amount   text not null default '' check (char_length(amount) <= 60),
  cost_zar numeric(10, 2) not null default 0 check (cost_zar >= 0),
  primary key (post_id, position)
);

create table public.post_steps (
  post_id  uuid not null references public.posts (id) on delete cascade,
  position integer not null check (position between 0 and 29),
  body     text not null check (char_length(body) between 1 and 600),
  primary key (post_id, position)
);

create table public.reactions (
  post_id    uuid not null references public.posts (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  kind       text not null check (kind in ('like', 'cooked')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id, kind)
);
create index reactions_post_idx on public.reactions (post_id, kind);

create table public.comments (
  id          uuid primary key default gen_random_uuid(),
  post_id     uuid not null references public.posts (id) on delete cascade,
  author_id   uuid not null references public.profiles (id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 80),
  body        text not null check (char_length(body) between 1 and 1000),
  created_at  timestamptz not null default now(),
  removed_at  timestamptz
);
create index comments_post_idx on public.comments (post_id, removed_at, created_at);

create table public.reports (
  id          uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('post', 'comment')),
  target_id   uuid not null,
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  reason      text not null check (char_length(reason) between 1 and 300),
  created_at  timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references public.profiles (id) on delete set null
);
create index reports_open_idx on public.reports (resolved_at, created_at desc);

-- ---------------------------------------------------------------------------
-- Fasting Journey (health information: each member sees only their own)
-- ---------------------------------------------------------------------------

create table public.fasting_sessions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  schedule_id  text not null check (char_length(schedule_id) between 1 and 32),
  -- 4 to 16 hours: longer fasts were removed in the final prototype review.
  target_hours numeric(4, 2) not null check (target_hours between 4 and 16),
  started_at   timestamptz not null,
  ended_at     timestamptz,
  note         text not null default '' check (char_length(note) <= 300),
  created_at   timestamptz not null default now(),
  check (ended_at is null or ended_at >= started_at)
);
create index fasting_sessions_user_idx on public.fasting_sessions (user_id, started_at desc);
-- At most one fast running per member.
create unique index fasting_one_active_idx on public.fasting_sessions (user_id) where ended_at is null;

create table public.fasting_prefs (
  user_id      uuid primary key references public.profiles (id) on delete cascade,
  schedule_id  text not null check (char_length(schedule_id) between 1 and 32),
  target_hours numeric(4, 2) not null check (target_hours between 4 and 16),
  updated_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Grocery lists shared by code (not tied to an account)
-- ---------------------------------------------------------------------------

create table public.grocery_rooms (
  -- Same format as the server's codes, e.g. CART-7KQ2M9XA.
  code       text primary key check (code ~ '^[A-Z0-9-]{4,24}$'),
  data       jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index grocery_rooms_updated_idx on public.grocery_rooms (updated_at);

-- ---------------------------------------------------------------------------
-- Cached machine translations of interface text
-- ---------------------------------------------------------------------------

create table public.translations (
  locale     text not null check (char_length(locale) <= 8),
  source     text not null check (char_length(source) <= 4000),
  translated text not null check (char_length(translated) <= 8000),
  created_at timestamptz not null default now(),
  primary key (locale, source)
);

-- ---------------------------------------------------------------------------
-- Rate limits (the server kept these in memory; now they survive restarts)
-- ---------------------------------------------------------------------------

create table public.rate_limits (
  user_id uuid not null references public.profiles (id) on delete cascade,
  action  text not null,
  at      timestamptz not null default now()
);
create index rate_limits_lookup_idx on public.rate_limits (user_id, action, at desc);

-- ---------------------------------------------------------------------------
-- Every table closed until a rule opens it (next migration)
-- ---------------------------------------------------------------------------

alter table public.profiles         enable row level security;
alter table public.memberships      enable row level security;
alter table public.checkouts        enable row level security;
alter table public.payments         enable row level security;
alter table public.posts            enable row level security;
alter table public.post_ingredients enable row level security;
alter table public.post_steps       enable row level security;
alter table public.reactions        enable row level security;
alter table public.comments         enable row level security;
alter table public.reports          enable row level security;
alter table public.fasting_sessions enable row level security;
alter table public.fasting_prefs    enable row level security;
alter table public.grocery_rooms    enable row level security;
alter table public.translations     enable row level security;
alter table public.rate_limits      enable row level security;
