-- EIRWAY Phase 1 - 0004: seed (plans, durations, feature catalogue)
-- Everything is inactive and priced at 0 until you configure it.

insert into public.plans (code, name, sort_order, active) values
  ('basic',    '{"en": "Basic",    "pt-br": "Basic",    "es": "Basic"}',    1, false),
  ('standard', '{"en": "Standard", "pt-br": "Standard", "es": "Standard"}', 2, false),
  ('premium',  '{"en": "Premium",  "pt-br": "Premium",  "es": "Premium"}',  3, false)
on conflict (code) do nothing;

insert into public.plan_prices (plan_id, duration_months, price_cents, currency, active)
select p.id, d.months, 0, 'EUR', false
from public.plans p
cross join (values (1), (3), (6), (12)) as d(months)
on conflict (plan_id, duration_months, currency) do nothing;

-- Feature catalogue: one feature per product module. The web app maps each
-- module to one of these codes; which plan unlocks which feature is data
-- (plan_features) and is NOT seeded.
insert into public.features (code, name) values
  ('life_in_ireland', '{"en": "Life in Ireland",  "pt-br": "Vida na Irlanda",     "es": "Vida en Irlanda"}'),
  ('ai_assistant',    '{"en": "Eirway AI",        "pt-br": "Eirway AI",           "es": "Eirway AI"}'),
  ('cv_builder',      '{"en": "Career tools",     "pt-br": "Ferramentas de carreira", "es": "Herramientas de carrera"}'),
  ('english_courses', '{"en": "English",          "pt-br": "Inglês",              "es": "Inglés"}'),
  ('jobs',            '{"en": "Jobs",             "pt-br": "Vagas",               "es": "Empleos"}'),
  ('accommodation',   '{"en": "Home",             "pt-br": "Moradia",             "es": "Alojamiento"}'),
  ('events',          '{"en": "Events",           "pt-br": "Eventos",             "es": "Eventos"}')
on conflict (code) do nothing;

-- Example of how to configure a plan later (do not run as is):
--   insert into public.plan_features (plan_id, feature_id, limit_value)
--   select p.id, f.id, null from public.plans p, public.features f
--   where p.code = 'basic' and f.code in ('life_in_ireland', 'events');
--   update public.plans set active = true where code = 'basic';
--   update public.plan_prices set price_cents = 1500, active = true
--   where duration_months = 1 and plan_id = (select id from public.plans where code = 'basic');
--
-- First super admin (replace with the user's auth.users id):
--   insert into public.user_roles (user_id, role) values ('<USER_UUID>', 'super_admin');
