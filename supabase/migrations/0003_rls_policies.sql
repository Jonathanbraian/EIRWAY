-- EIRWAY Phase 1 - 0003: Row Level Security on every table

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.plans enable row level security;
alter table public.plan_prices enable row level security;
alter table public.features enable row level security;
alter table public.plan_features enable row level security;
alter table public.organisations enable row level security;
alter table public.licence_codes enable row level security;
alter table public.subscriptions enable row level security;
alter table public.leads enable row level security;

-- profiles: each user sees and edits only their own row (rows are created by trigger)
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = auth.uid());
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles_admin_select" on public.profiles
  for select to authenticated using (public.is_admin());

-- user_roles
create policy "user_roles_select_own" on public.user_roles
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "user_roles_super_admin_write" on public.user_roles
  for all to authenticated using (public.is_super_admin()) with check (public.is_super_admin());

-- plans: public can read active plans; subscribers keep seeing the plan they hold
create policy "plans_select_active" on public.plans
  for select to anon, authenticated using (active);
create policy "plans_select_subscribed" on public.plans
  for select to authenticated using (
    exists (select 1 from public.subscriptions s where s.user_id = auth.uid() and s.plan_id = plans.id)
  );
create policy "plans_admin_all" on public.plans
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- plan_prices
create policy "plan_prices_select_active" on public.plan_prices
  for select to anon, authenticated using (
    active and exists (select 1 from public.plans p where p.id = plan_prices.plan_id and p.active)
  );
create policy "plan_prices_select_subscribed" on public.plan_prices
  for select to authenticated using (
    exists (select 1 from public.subscriptions s where s.user_id = auth.uid() and s.plan_price_id = plan_prices.id)
  );
create policy "plan_prices_admin_all" on public.plan_prices
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- features: names are public marketing information
create policy "features_select_all" on public.features
  for select to anon, authenticated using (true);
create policy "features_admin_all" on public.features
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- plan_features
create policy "plan_features_select_active" on public.plan_features
  for select to anon, authenticated using (
    exists (select 1 from public.plans p where p.id = plan_features.plan_id and p.active)
  );
create policy "plan_features_select_subscribed" on public.plan_features
  for select to authenticated using (
    exists (select 1 from public.subscriptions s where s.user_id = auth.uid() and s.plan_id = plan_features.plan_id)
  );
create policy "plan_features_admin_all" on public.plan_features
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- organisations and licence codes: admin only (redeem via redeem_licence_code())
create policy "organisations_admin_all" on public.organisations
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "licence_codes_admin_all" on public.licence_codes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- subscriptions: users read their own; writes happen server side
-- (service role / payment webhook / redeem_licence_code) or by admins.
create policy "subscriptions_select_own" on public.subscriptions
  for select to authenticated using (user_id = auth.uid());
create policy "subscriptions_admin_all" on public.subscriptions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- leads: anyone can insert (validated), only admins can read
revoke all on public.leads from anon, authenticated;
grant insert on public.leads to anon, authenticated;
grant select, update, delete on public.leads to authenticated;

create policy "leads_public_insert" on public.leads
  for insert to anon, authenticated with check (
    char_length(name) between 1 and 120
    and char_length(email) between 5 and 254
    and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    and (country is null or char_length(country) <= 8)
    and (preferred_locale is null or char_length(preferred_locale) <= 16)
    and (source is null or char_length(source) <= 64)
    and (utm_source is null or char_length(utm_source) <= 128)
    and (utm_campaign is null or char_length(utm_campaign) <= 128)
    and (utm_medium is null or char_length(utm_medium) <= 128)
  );
create policy "leads_admin_select" on public.leads
  for select to authenticated using (public.is_admin());
create policy "leads_admin_update" on public.leads
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "leads_admin_delete" on public.leads
  for delete to authenticated using (public.is_admin());
