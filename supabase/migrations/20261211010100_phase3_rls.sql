-- =====================================================================
-- al-nawras-german  |  Phase 3  |  Migration 2 of 4: RLS + grants
-- Public reads are limited to published articles, active services,
-- active coverage, and the public subset of the website settings.
-- ---------------------------------------------------------------------
begin;

alter table public.article_categories enable row level security;
alter table public.articles           enable row level security;
alter table public.coverage_areas     enable row level security;
alter table public.site_settings      enable row level security;

-- ---------------------------------------------------------------------
-- article_categories: public sees active categories only
-- ---------------------------------------------------------------------
drop policy if exists article_categories_select_public on public.article_categories;
create policy article_categories_select_public
  on public.article_categories for select to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists article_categories_write_admin on public.article_categories;
create policy article_categories_write_admin
  on public.article_categories for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------
-- articles: public sees published rows whose date has arrived
-- ---------------------------------------------------------------------
drop policy if exists articles_select_public on public.articles;
create policy articles_select_public
  on public.articles for select to anon, authenticated
  using (
    (status = 'published' and published_at is not null and published_at <= now())
    or public.is_admin()
  );

drop policy if exists articles_write_admin on public.articles;
create policy articles_write_admin
  on public.articles for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- A published article can only point at a category the public can see.
create or replace function public.article_category_is_visible(p_category_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_category_id is null or exists (
    select 1 from public.article_categories c
    where c.id = p_category_id and c.is_active
  ) or public.is_admin()
$$;

revoke all on function public.article_category_is_visible(uuid) from public;
grant execute on function public.article_category_is_visible(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- coverage_areas: public sees active rows only
-- ---------------------------------------------------------------------
drop policy if exists coverage_areas_select_public on public.coverage_areas;
create policy coverage_areas_select_public
  on public.coverage_areas for select to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists coverage_areas_write_admin on public.coverage_areas;
create policy coverage_areas_write_admin
  on public.coverage_areas for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------
-- site_settings: administrators only on the table itself
-- ---------------------------------------------------------------------
drop policy if exists site_settings_select_admin on public.site_settings;
create policy site_settings_select_admin
  on public.site_settings for select to authenticated
  using (public.is_admin());

drop policy if exists site_settings_update_admin on public.site_settings;
create policy site_settings_update_admin
  on public.site_settings for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists site_settings_insert_admin on public.site_settings;
create policy site_settings_insert_admin
  on public.site_settings for insert to authenticated
  with check (public.is_admin());

-- The public reads the display fields through this view only. The view is
-- owned by the migration role, so it returns the whitelisted columns without
-- exposing notify_email, internal_notes or anything added later.
create or replace view public.site_settings_public as
select
  id, company_name, tagline, logo_path, favicon_path,
  phone_calls, phone_whatsapp, email, address, working_hours,
  facebook_url, instagram_url, tiktok_url,
  hero_title, hero_subtitle, hero_cta_label,
  about_intro, about_mission, about_vision, about_values,
  footer_note, seo_title, seo_description, privacy_policy,
  updated_at
from public.site_settings;

-- ---------------------------------------------------------------------
-- contact_messages: staff triage, admin delete (Phase 2 policies stay)
-- ---------------------------------------------------------------------
drop policy if exists contact_messages_update_staff on public.contact_messages;
create policy contact_messages_update_staff
  on public.contact_messages for update to authenticated
  using (public.is_staff_or_admin())
  with check (public.is_staff_or_admin());

-- ---------------------------------------------------------------------
-- Grants. RLS filters rows; grants decide which verb is reachable at all.
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

revoke all on public.site_settings      from anon;
revoke all on public.articles           from anon;
revoke all on public.article_categories from anon;
revoke all on public.coverage_areas     from anon;

grant select on public.articles           to anon;
grant select on public.article_categories to anon;
grant select on public.coverage_areas     to anon;
grant select on public.site_settings_public to anon, authenticated;

grant select, insert, update, delete on public.articles           to authenticated;
grant select, insert, update, delete on public.article_categories to authenticated;
grant select, insert, update, delete on public.coverage_areas     to authenticated;
grant select, update on public.site_settings                      to authenticated;

commit;
