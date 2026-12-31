# EIRWAY - Your way in Ireland.

Phase 1 (foundation): public multi-language website, installable web app (PWA), auth, onboarding,
paywall shell, and a fully data-driven membership schema.

Stack: Next.js 15 (App Router) + TypeScript + Tailwind CSS 4, next-intl, Supabase (Auth, Postgres + RLS), Netlify.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in the values below
npm run dev                  # http://localhost:3000
npm run check                # i18n parity + typecheck + lint
```

## Environment variables (local `.env.local` and Netlify > Site settings > Environment variables)

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase > Project Settings > API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | anon / publishable key (never the service role key) |
| `NEXT_PUBLIC_SITE_URL` | yes in production | e.g. `https://eirway.com`; used for canonical, hreflang, sitemap, auth redirects |
| `NEXT_PUBLIC_CONTACT_EMAIL` | no | shown on the Contact page |
| `PAYMENT_PROVIDER` | no | `none` in Phase 1 |

`NEXT_PUBLIC_*` values are inlined at build time: redeploy after changing them.

## Database (Supabase)

Run the files in `supabase/migrations` in order, in the Supabase SQL editor:

1. `0001_core_tables.sql` - tables
2. `0002_functions_triggers.sql` - profile trigger, `is_admin()`, `has_feature()`, `redeem_licence_code()`
3. `0003_rls_policies.sql` - RLS on every table
4. `0004_seed.sql` - 3 plans x 4 durations (price 0, inactive) and the feature catalogue
5. `0005_feedback.sql` - customer feedback table, RLS and the public view `feedback_public`
6. `0006_security_and_journey.sql` - security fixes (part 1a, already applied) and My Journey tasks (part 1b)

Then in Supabase > Authentication: set **Site URL** to `NEXT_PUBLIC_SITE_URL` and add
`<site url>/auth/callback` to **Redirect URLs** (also `http://localhost:3000/auth/callback` for dev).
Keep "Confirm email" enabled.

### Going live with memberships
Plans stay hidden until configured (see the commented example at the end of `0004_seed.sql`):
set prices, `active = true` on plans and prices, and add `plan_features` rows. The paywall and
`/membership` page update automatically (5 minute cache on the public page).

### Approving customer feedback
New feedback arrives with `approved = false` and is not shown. In Supabase > Table Editor > `feedback`, open the row,
check the text and set `approved` to true (`approved_at` is filled automatically). It then appears in the
"What people say" section within 5 minutes, only if the author ticked `publish_consent`. The email is never exposed.
The section is hidden while there is no approved feedback.

### First admin
Insert a row in `user_roles` for your user id with role `super_admin` (the admin UI is a later phase).

## Conventions

- **Languages**: `src/i18n/config.ts` is the locale registry. To add a language, add
  `src/messages/<code>.json` and one entry in `LOCALES` (set `dir: "rtl"` for RTL languages;
  layouts use logical CSS properties). `npm run check:i18n` enforces key parity and bans em/en dashes.
- **No hardcoded UI text**: everything comes from `src/messages/*.json`.
- **Editorial content (future)**: one row per locale with a `locale` text column. Short labels of
  configuration entities (plans, features) use a jsonb column keyed by locale.
- **Colours**: only in `src/styles/tokens.css` (approved palette, taken from the logo). Buttons and links use
  `--eir-primary-strong` (5.3:1 with white); the brand green is only 3.9:1 on white, so it is for decoration.
  Orange is used with dark text, or `--eir-accent-strong` when orange text is needed.
- **Access control**: `hasFeature(userId, code)` in `src/lib/membership.ts` (mirrored in SQL by
  `public.has_feature`). Module-to-feature mapping is in `src/lib/modules.ts`.
- **Payments hook (Phase 2)**: implement `PaymentProvider` (`src/lib/payments/provider.ts`), select it in
  `src/lib/payments/index.ts`, and finish `src/app/api/webhooks/payments/route.ts` to write subscriptions
  with the service role.
- **Brand assets**: PNGs in `public/brand/` (provisional until the designer's SVGs arrive). After replacing
  `wordmark.png` or `app-icon-1024.png`, run `node scripts/make-brand-assets.mjs` to regenerate
  `wordmark-light.png` (for dark surfaces) and the PWA icons / favicon in `public/icons/`.

## Deploy (Netlify)

Connect the GitHub repo; `netlify.toml` sets the build (`npm run build`) and the Next.js runtime plugin.
Add the environment variables above, then deploy.

## Notes

- Lead form rate limiting is in-memory (best effort on serverless); the database also allows one lead per email.
- The service worker only caches static assets; pages and data always hit the network.
