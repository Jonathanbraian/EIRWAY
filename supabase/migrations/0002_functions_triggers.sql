-- EIRWAY Phase 1 - 0002: helper functions and triggers

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger subscriptions_set_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- Role helpers (security definer so they can be used inside RLS policies safely)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role in ('super_admin', 'admin')
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'super_admin'
  );
$$;

-- Create a profile whenever a user signs up. Sign-up metadata carries
-- full_name, locale, marketing_consent and terms_accepted.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  consent boolean := coalesce((meta ->> 'marketing_consent')::boolean, false);
  terms boolean := coalesce((meta ->> 'terms_accepted')::boolean, false);
begin
  insert into public.profiles (id, full_name, locale, marketing_consent, marketing_consent_at, terms_accepted_at)
  values (
    new.id,
    nullif(left(meta ->> 'full_name', 120), ''),
    coalesce(nullif(left(meta ->> 'locale', 16), ''), 'en'),
    consent,
    case when consent then now() end,
    case when terms then now() end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Does the user have an active subscription whose plan unlocks the feature?
-- Mirrors hasFeature() in the web app so native apps can reuse it.
create or replace function public.has_feature(p_user uuid, p_code text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.subscriptions s
    join public.plan_features pf on pf.plan_id = s.plan_id
    join public.features f on f.id = pf.feature_id
    where s.user_id = p_user
      and f.code = p_code
      and s.status in ('active', 'expiring_soon')
      and s.starts_at <= now()
      and s.ends_at > now()
      and (p_user = auth.uid() or public.is_admin() or auth.role() = 'service_role')
  );
$$;

-- B2B: redeem a licence code (no UI yet). Creates an organisation subscription.
create or replace function public.redeem_licence_code(p_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  lc public.licence_codes%rowtype;
  new_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;

  select * into lc
  from public.licence_codes
  where code = upper(trim(p_code))
  for update;

  if not found
     or lc.redeemed_by is not null
     or (lc.expires_at is not null and lc.expires_at < now())
     or not exists (select 1 from public.organisations o where o.id = lc.organisation_id and o.active) then
    raise exception 'invalid_code';
  end if;

  insert into public.subscriptions (
    user_id, plan_id, status, starts_at, ends_at, source, organisation_id, licence_code_id
  ) values (
    auth.uid(), lc.plan_id, 'active', now(), now() + make_interval(months => lc.duration_months),
    'organisation', lc.organisation_id, lc.id
  ) returning id into new_id;

  update public.licence_codes
  set redeemed_by = auth.uid(), redeemed_at = now()
  where id = lc.id;

  return new_id;
end;
$$;

revoke all on function public.redeem_licence_code(text) from public, anon;
grant execute on function public.redeem_licence_code(text) to authenticated;
revoke all on function public.has_feature(uuid, text) from public, anon;
grant execute on function public.has_feature(uuid, text) to authenticated;
