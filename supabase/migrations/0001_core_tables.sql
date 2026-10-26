-- EIRWAY Phase 1 - 0001: core tables
-- Convention: short labels of configuration entities (plans, features) use a jsonb
-- column keyed by locale, e.g. {"en": "...", "pt-br": "...", "es": "..."}.
-- Editorial content (future) uses one row per locale with a `locale` text column.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- profiles (id = auth.users.id)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  locale text not null default 'en',
  country_of_origin text,
  user_type text check (user_type in ('language_student', 'university_student', 'worker', 'other')),
  journey_stage text check (journey_stage in ('planning', 'arriving', 'settling_in', 'working_learning', 'growing')),
  city text,
  goals text[] not null default '{}',
  onboarding_completed_at timestamptz,
  marketing_consent boolean not null default false,
  marketing_consent_at timestamptz,
  terms_accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- user_roles (for the future admin area)
-- ---------------------------------------------------------------------------
create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('super_admin', 'admin', 'content_manager', 'support')),
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

-- ---------------------------------------------------------------------------
-- Membership catalogue (100% data driven)
-- ---------------------------------------------------------------------------
create table public.plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code in ('basic', 'standard', 'premium')),
  name jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  active boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.plan_prices (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans (id) on delete cascade,
  duration_months integer not null check (duration_months in (1, 3, 6, 12)),
  price_cents integer not null default 0 check (price_cents >= 0),
  currency text not null default 'EUR',
  active boolean not null default false,
  created_at timestamptz not null default now(),
  unique (plan_id, duration_months, currency)
);

create table public.features (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.plan_features (
  plan_id uuid not null references public.plans (id) on delete cascade,
  feature_id uuid not null references public.features (id) on delete cascade,
  limit_value integer,
  primary key (plan_id, feature_id)
);

-- ---------------------------------------------------------------------------
-- B2B base (database only, no UI in Phase 1)
-- ---------------------------------------------------------------------------
create table public.organisations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null default 'other' check (type in ('school', 'agency', 'employer', 'other')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.licence_codes (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations (id) on delete cascade,
  code text not null unique,
  plan_id uuid not null references public.plans (id),
  duration_months integer not null check (duration_months in (1, 3, 6, 12)),
  redeemed_by uuid references auth.users (id) on delete set null,
  redeemed_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- subscriptions
-- ---------------------------------------------------------------------------
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plan_id uuid not null references public.plans (id),
  plan_price_id uuid references public.plan_prices (id),
  status text not null default 'pending_payment' check (
    status in ('pending_payment', 'active', 'expiring_soon', 'expired', 'cancelled', 'payment_failed', 'refunded')
  ),
  starts_at timestamptz,
  ends_at timestamptz,
  source text not null default 'individual' check (source in ('individual', 'organisation')),
  organisation_id uuid references public.organisations (id),
  licence_code_id uuid references public.licence_codes (id),
  external_reference text, -- payment provider id (Stripe) in the next phase
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status in ('pending_payment', 'payment_failed') or (starts_at is not null and ends_at is not null))
);

create index subscriptions_user_idx on public.subscriptions (user_id, status);

-- ---------------------------------------------------------------------------
-- leads (public insert, admin read)
-- ---------------------------------------------------------------------------
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  country text,
  preferred_locale text,
  user_type text check (user_type in ('language_student', 'university_student', 'worker', 'other')),
  journey_stage text check (journey_stage in ('planning', 'arriving', 'settling_in', 'working_learning', 'growing')),
  marketing_consent boolean not null default false,
  consent_at timestamptz,
  source text,
  utm_source text,
  utm_campaign text,
  utm_medium text,
  created_at timestamptz not null default now(),
  check (marketing_consent = false or consent_at is not null)
);

-- One lead per email: repeated submissions are ignored by the API (conflict) and
-- the same unique index limits spam from a single address.
create unique index leads_email_unique on public.leads (lower(email));
