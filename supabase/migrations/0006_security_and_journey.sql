-- EIRWAY - 0006: security fixes (part 1a, already applied by hand) and My Journey tasks (part 1b, to run)

-- =====================================================================================
-- PART 1a - SECURITY FIXES. ALREADY RUN MANUALLY IN SUPABASE.
-- Kept here only so the repository matches the database. Idempotent: safe to run again.
-- =====================================================================================

-- Public feedback: anon/authenticated can read only approved + consented rows, and only these columns
-- (the email never leaves). The view now runs with the caller's rights and goes through the policy below.
revoke select on public.feedback from authenticated;
grant select (id, first_name, country, user_type, rating, message, created_at) on public.feedback to anon, authenticated;
drop policy if exists "feedback_public_select" on public.feedback;
create policy "feedback_public_select" on public.feedback
  for select to anon, authenticated using (approved = true and publish_consent = true);
alter view public.feedback_public set (security_invoker = true);

-- Fixed search_path on trigger functions
alter function public.set_updated_at() set search_path = public;
alter function public.set_feedback_approved_at() set search_path = public;

-- Function execution rights
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.is_super_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_super_admin() to authenticated;

-- =====================================================================================
-- PART 1b - MY JOURNEY. TO RUN NOW (run only from here down).
-- =====================================================================================

create table if not exists public.journey_tasks (
  id uuid primary key default gen_random_uuid(),
  code text not null unique, -- stable key used by the seed
  stage text not null check (stage in ('planning', 'arriving', 'settling_in', 'working_learning', 'growing')),
  group_code text not null check (group_code in ('documents', 'money', 'daily_life')),
  sort_order integer not null default 0,
  title jsonb not null default '{}'::jsonb, -- {"en": "...", "pt-br": "...", "es": "..."}
  meta jsonb not null default '{}'::jsonb,
  urgent boolean not null default false,
  link_module text, -- feature code of the module the task opens, e.g. life_in_ireland, accommodation
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists journey_tasks_stage_idx on public.journey_tasks (stage, group_code, sort_order) where active;

create table if not exists public.user_journey_tasks (
  user_id uuid not null references auth.users (id) on delete cascade,
  task_id uuid not null references public.journey_tasks (id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, task_id)
);

alter table public.journey_tasks enable row level security;
alter table public.user_journey_tasks enable row level security;

drop policy if exists "journey_tasks_select_active" on public.journey_tasks;
create policy "journey_tasks_select_active" on public.journey_tasks
  for select to authenticated using (active);
drop policy if exists "journey_tasks_admin_all" on public.journey_tasks;
create policy "journey_tasks_admin_all" on public.journey_tasks
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "user_journey_tasks_select_own" on public.user_journey_tasks;
create policy "user_journey_tasks_select_own" on public.user_journey_tasks
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "user_journey_tasks_insert_own" on public.user_journey_tasks;
create policy "user_journey_tasks_insert_own" on public.user_journey_tasks
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "user_journey_tasks_delete_own" on public.user_journey_tasks;
create policy "user_journey_tasks_delete_own" on public.user_journey_tasks
  for delete to authenticated using (user_id = auth.uid());

-- Seed: only the "arriving" stage for now.
insert into public.journey_tasks (code, stage, group_code, sort_order, title, meta, urgent, link_module) values
  ('irp_appointment', 'arriving', 'documents', 1, '{"en": "Book your IRP appointment", "pt-br": "Agende seu atendimento do IRP", "es": "Reserva tu cita para el IRP"}', '{"en": "Guide · 5 min read", "pt-br": "Guia · 5 min de leitura", "es": "Guía · 5 min de lectura"}', true, 'life_in_ireland'),
  ('pps_number', 'arriving', 'documents', 2, '{"en": "Get your PPS number", "pt-br": "Obtenha seu número PPS", "es": "Consigue tu número PPS"}', '{"en": "Guide · 5 min read", "pt-br": "Guia · 5 min de leitura", "es": "Guía · 5 min de lectura"}', false, 'life_in_ireland'),
  ('school_registration', 'arriving', 'documents', 3, '{"en": "Register at your school", "pt-br": "Matricule-se na sua escola", "es": "Inscríbete en tu escuela"}', '{"en": "Guide · 5 min read", "pt-br": "Guia · 5 min de leitura", "es": "Guía · 5 min de lectura"}', false, 'life_in_ireland'),
  ('bank_account', 'arriving', 'money', 1, '{"en": "Open a bank account", "pt-br": "Abra uma conta bancária", "es": "Abre una cuenta bancaria"}', '{"en": "Guide · 5 min read", "pt-br": "Guia · 5 min de leitura", "es": "Guía · 5 min de lectura"}', false, 'life_in_ireland'),
  ('tax_basics', 'arriving', 'money', 2, '{"en": "Learn how tax works in Ireland", "pt-br": "Entenda como funcionam os impostos na Irlanda", "es": "Aprende cómo funcionan los impuestos en Irlanda"}', '{"en": "Guide · 5 min read", "pt-br": "Guia · 5 min de leitura", "es": "Guía · 5 min de lectura"}', false, 'life_in_ireland'),
  ('sim_card', 'arriving', 'daily_life', 1, '{"en": "Get a local SIM card", "pt-br": "Compre um chip local", "es": "Consigue una tarjeta SIM local"}', '{"en": "Guide · 5 min read", "pt-br": "Guia · 5 min de leitura", "es": "Guía · 5 min de lectura"}', false, 'life_in_ireland'),
  ('leap_card', 'arriving', 'daily_life', 2, '{"en": "Get a Leap Card", "pt-br": "Peça um Leap Card", "es": "Consigue una Leap Card"}', '{"en": "Guide · 5 min read", "pt-br": "Guia · 5 min de leitura", "es": "Guía · 5 min de lectura"}', false, 'life_in_ireland'),
  ('gp_registration', 'arriving', 'daily_life', 3, '{"en": "Register with a GP", "pt-br": "Cadastre-se em um médico de família (GP)", "es": "Regístrate con un médico de cabecera (GP)"}', '{"en": "Guide · 5 min read", "pt-br": "Guia · 5 min de leitura", "es": "Guía · 5 min de lectura"}', false, 'life_in_ireland'),
  ('first_place', 'arriving', 'daily_life', 4, '{"en": "Find a first place to stay", "pt-br": "Encontre um primeiro lugar para ficar", "es": "Encuentra un primer alojamiento"}', '{"en": "Guide · 5 min read", "pt-br": "Guia · 5 min de leitura", "es": "Guía · 5 min de lectura"}', false, 'accommodation'),
  ('long_term_home', 'arriving', 'daily_life', 5, '{"en": "Find a long-term home", "pt-br": "Encontre uma moradia de longo prazo", "es": "Encuentra una vivienda a largo plazo"}', '{"en": "Guide · 5 min read", "pt-br": "Guia · 5 min de leitura", "es": "Guía · 5 min de lectura"}', false, 'accommodation')
on conflict (code) do nothing;
