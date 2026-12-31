-- EIRWAY - 0005: customer feedback (public form, moderated, shown on the landing page)
--
-- Flow: anyone submits feedback (approved = false). An admin approves it by hand in
-- the Supabase Table Editor (set `approved` = true) until the admin panel exists.
-- Only approved rows whose author gave publish consent are exposed, through the
-- view public.feedback_public (no email, no consent fields).

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  first_name text not null check (char_length(first_name) between 1 and 60),
  country text check (country is null or char_length(country) <= 8),
  user_type text check (user_type in ('language_student', 'university_student', 'worker', 'other')),
  rating integer not null check (rating between 1 and 5),
  message text not null check (char_length(message) between 10 and 1000),
  email text check (email is null or (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  locale text check (locale is null or char_length(locale) <= 16),
  publish_consent boolean not null default false,
  consent_at timestamptz,
  approved boolean not null default false,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  check (publish_consent = false or consent_at is not null)
);

create index feedback_public_idx on public.feedback (created_at desc) where approved and publish_consent;

-- Fill approved_at automatically when a row is approved from the Table Editor.
create or replace function public.set_feedback_approved_at()
returns trigger
language plpgsql
as $$
begin
  if new.approved and not coalesce(old.approved, false) then
    new.approved_at = coalesce(new.approved_at, now());
  elsif not new.approved then
    new.approved_at = null;
  end if;
  return new;
end;
$$;

create trigger feedback_set_approved_at
  before update on public.feedback
  for each row execute function public.set_feedback_approved_at();

-- Row Level Security
alter table public.feedback enable row level security;

revoke all on public.feedback from anon, authenticated;
grant insert on public.feedback to anon, authenticated;
grant select, update, delete on public.feedback to authenticated; -- still limited to admins by the policies below

create policy "feedback_public_insert" on public.feedback
  for insert to anon, authenticated with check (
    approved = false
    and approved_at is null
    and char_length(first_name) between 1 and 60
    and rating between 1 and 5
    and char_length(message) between 10 and 1000
    and (country is null or char_length(country) <= 8)
    and (locale is null or char_length(locale) <= 16)
    and (email is null or (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'))
    and (publish_consent = false or consent_at is not null)
  );
create policy "feedback_admin_select" on public.feedback
  for select to authenticated using (public.is_admin());
create policy "feedback_admin_update" on public.feedback
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "feedback_admin_delete" on public.feedback
  for delete to authenticated using (public.is_admin());

-- Public view: only approved feedback with publish consent, and only the fields shown on the site.
-- It runs with the view owner's rights on purpose (security_invoker = false) so that anonymous
-- visitors can read these rows without any access to the table itself.
create view public.feedback_public
  with (security_invoker = false)
as
  select id, first_name, country, user_type, rating, message, created_at
  from public.feedback
  where approved = true and publish_consent = true;

revoke all on public.feedback_public from public, anon, authenticated;
grant select on public.feedback_public to anon, authenticated;
