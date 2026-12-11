# Phase 2 security model and RLS proof

Scope: `supabase/migrations/20261210120000_phase2_schema.sql`,
`20261210120100_phase2_rls.sql`, `20261210120200_phase2_seed_services.sql`.

## Who is who

| Actor | How Supabase identifies it | What it may do |
| --- | --- | --- |
| Public visitor | role `anon`, no JWT | read `services` where `is_active`; insert one `service_requests` row; insert one `contact_messages` row |
| Signed-in user with no `profiles` row | role `authenticated` | same as public visitor; no admin data |
| `pending` (any self-signed-up account) | `profiles.role = 'pending'` | nothing beyond a public visitor: own profile row only, no requests, no messages, no writes |
| `staff` | `profiles.role = 'staff'` | read requests and contact messages, change `status` and `admin_notes` only |
| `admin` | `profiles.role = 'admin'` | everything staff can do, plus edit customer data, delete, manage services, read all profiles, change roles |

## Table matrix

| Table | anon | authenticated (no profile or `pending`) | staff | admin |
| --- | --- | --- | --- | --- |
| `profiles` | none | own row only (none if no row) | own row | all rows, insert, update, delete |
| `services` | SELECT active only | SELECT active only | SELECT active only | full |
| `service_requests` | INSERT only | INSERT only | SELECT, UPDATE (status + notes) | full |
| `contact_messages` | INSERT only | INSERT only | SELECT, UPDATE | full |

`anon` has no `SELECT` grant at all on `service_requests`, `contact_messages` and `profiles`, so a leaked anon key cannot read a customer row even if a policy were miswritten later.

Because of that, the public request form never asks the row back after inserting. `submitServiceRequest` sends a plain `INSERT` (no `.select()`), and the reference shown to the visitor (`AN-XXXXXX`) is generated in the browser and stored in `client_reference`. A missing `SELECT` grant therefore cannot turn a successful submission into a false error.

## How the guarantees are implemented

1. **RLS on all four tables.** No table is readable without a policy, and the only public read policy is `services_select_public_active`.
2. **Helpers are `SECURITY DEFINER` with `search_path = ''`.** `is_admin()`, `is_staff_or_admin()`, `current_role_name()` and `service_is_active()` read `profiles` without recursing into its own RLS, and cannot be redirected to an attacker's schema.
3. **Public insert is shape-limited.** The insert policy on `service_requests` requires `status = 'new'`, `admin_notes is null`, and a `service_id` that is null or an *active* service. A visitor cannot file a request that is already "completed", cannot seed internal notes, and cannot probe inactive services.
4. **Role escalation is blocked in the database.** `profiles_guard_role` rejects any role change made by a JWT-bearing caller who is not an admin, and rejects any change to `id`. A staff user cannot promote themselves even with a hand-written API call.
5. **Staff edits are field-scoped.** `guard_request_staff_update` rejects any change to customer data by a non-admin; staff can only move `status` and write `admin_notes`.
6. **Signing up grants nothing.** `handle_new_user` always inserts `role = 'pending'`, whatever `raw_user_meta_data` claims. `pending` is not `staff` and not `admin`, so every policy that matters (`is_staff_or_admin()`, `is_admin()`) is false for it: a fresh account reads zero requests, zero contact messages, and only its own profile row, and every write is refused. This holds **even with public signup left enabled**, which is why the signup switch below is defence in depth and not the only lock. Staff and admin exist only by explicit assignment.
7. **Deleting is admin-only**, and RLS makes a staff `DELETE` affect zero rows rather than error (verified below).
8. **No `service_role` anywhere in the frontend.** `.env.example` carries only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; the anon key is the only key that ships to the browser.

## Turning public signup off before go-live

The database does not depend on it, but do it anyway:

1. Authentication → Sign In / Providers → Email: turn off "Allow new users to sign up".
2. Authentication → Settings: turn off "Enable signups".

Anyone who signs up before you do that still lands as `pending` and can read nothing. Accounts created this way should be deleted in Authentication → Users.

## Creating the first administrator safely

Creating the first admin needs a channel that is *not* a browser session, because by design no end user can grant themselves `admin`.

1. Supabase dashboard -> Authentication -> Users -> **Add user** -> Create new user, with the company address and a strong password, "Auto Confirm User" on.
2. SQL Editor (runs as `postgres`, so `auth.uid()` is null and the role guard stands aside):

```sql
update public.profiles
set role = 'admin', full_name = 'اسم المدير'
where id = (select id from auth.users where email = 'admin@example.com');
```

3. Sign in at `/admin/login` with that address.

The same statement run from a signed-in browser session fails with `42501`, by design.

## Local verification (not Supabase)

`tests/run_rls_tests.sh` starts a throwaway PostgreSQL 16.2 cluster, recreates what Supabase provides (`anon` and `authenticated` roles, `auth.users`, `auth.uid()` reading `request.jwt.claims`), applies the three migrations in order and runs 48 assertions as anon / signed-in-without-profile / staff / admin.

Result on 2026-12-10: **48 passed, 0 failed**, covering:

- anon sees 2 active services and not the inactive one;
- anon can insert a request (with or without a `client_reference`) and a contact message;
- anon cannot set `status`, write `admin_notes`, choose an inactive service, read any of the three private tables, read back the request row it just inserted, insert a profile, write a malformed `client_reference`, or write/delete a service;
- a signed-in user with no profile row sees zero requests and zero profiles and cannot insert a service;
- staff reads requests, changes status, writes notes, edits own name, but cannot rewrite customer data, promote itself, insert a service, delete a request (0 rows affected), or see inactive services;
- admin reads all profiles, edits customer data, creates services, promotes staff, sees inactive services, deletes a request;
- a fresh signup lands as `pending`, reads zero requests, zero contact messages and only its own profile, deletes and updates zero rows, cannot insert a service, and cannot raise itself to `staff` or `admin`, even with `{"role":"admin"}` in its signup metadata.

What this does **not** prove, because it needs a real Supabase project:

- GoTrue sign-in, JWT issuance, session refresh and expiry behaviour;
- PostgREST actually returning zero rows rather than an error shape the UI must handle;
- Supabase's own default grants in the `public` schema (the migrations set grants explicitly, so this is expected to match);
- Auth settings such as "disable signups", which are dashboard state, not SQL.

## Phase 3 — public content, CMS and storage

Four migrations (`2026121101xxxx_phase3_*.sql`) add `article_categories`, `articles`, `coverage_areas`, `site_settings`, extra columns on `services` and `contact_messages`, and the `site-media` storage bucket.

| Object | anon | authenticated (no role) | staff | admin |
| --- | --- | --- | --- | --- |
| `articles` | SELECT published rows whose `published_at <= now()` | same | SELECT all, INSERT/UPDATE/DELETE | full |
| `article_categories` | SELECT `is_active` rows | same | read all, write | full |
| `coverage_areas` | SELECT `is_active` rows | same | read all, write | full |
| `site_settings` | no access to the table | no access | read | read + write |
| `site_settings_public` (view) | SELECT on whitelisted columns only | same | same | same |
| `services` (new columns) | published rows only | same | read | read + write |
| `contact_messages` | INSERT only | none | read + update status/notes | read + update + delete |
| `storage.objects` in `site-media` | SELECT (public bucket) | SELECT | SELECT | INSERT/UPDATE/DELETE |

`site_settings_public` is a `security_invoker = false` view owned by the migration role: it exposes company name, tagline, both phone numbers, the public email, working hours, social links and page copy, and deliberately hides `notify_email` and `internal_notes`.

The bucket is public for reads (image URLs must work in `<img>`), 5 MB, restricted to `image/png`, `image/jpeg`, `image/webp`, `image/x-icon`, `image/vnd.microsoft.icon`. Uploads are written under `services/`, `articles/` and `settings/` prefixes by the dashboard; only admins hold write policies, so a signed-in non-admin cannot replace an image.

Local verification on 2026-12-11: `tests/run_rls_tests.sh` now bootstraps a minimal `storage` schema and runs **71 assertions, 0 failed** (23 new ones for Phase 3), including: anon reads published articles only and never drafts, anon cannot insert an article, a signed-in user with no profile cannot write content, staff cannot publish, admin can publish and the trigger stamps `published_at`, and anon reads the public settings view without seeing `notify_email`.

Not covered locally: real Storage uploads through the S3/HTTP API and CDN URL signing (policy logic is tested; the network path is not).
