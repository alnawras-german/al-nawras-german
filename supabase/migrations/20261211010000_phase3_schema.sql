-- =====================================================================
-- al-nawras-german  |  Phase 3  |  Migration 1 of 4: schema
-- Additive only: extends services, adds articles, categories, coverage,
-- website settings, and the contact-message fields the CMS needs.
-- Nothing is dropped and no Phase 1/2 table is recreated.
-- =====================================================================
begin;

-- ---------------------------------------------------------------------
-- services: full description already exists; add the image and SEO fields
-- ---------------------------------------------------------------------
alter table public.services
  add column if not exists image_path       text,
  add column if not exists seo_title        text,
  add column if not exists seo_description  text,
  add column if not exists full_description text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'services_seo_description_len'
  ) then
    alter table public.services
      add constraint services_seo_description_len
      check (seo_description is null or char_length(seo_description) <= 200);
  end if;
end $$;

-- ---------------------------------------------------------------------
-- article_categories
-- ---------------------------------------------------------------------
create table if not exists public.article_categories (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  slug          text not null,
  description   text,
  display_order integer not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint article_categories_name_key unique (name),
  constraint article_categories_slug_key unique (slug),
  constraint article_categories_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint article_categories_name_len check (char_length(btrim(name)) between 2 and 80)
);

-- ---------------------------------------------------------------------
-- articles
-- ---------------------------------------------------------------------
create table if not exists public.articles (
  id                uuid primary key default gen_random_uuid(),
  title             text not null,
  slug              text not null,
  excerpt           text,
  content           text not null,
  category_id       uuid references public.article_categories (id) on delete set null,
  cover_image_path  text,
  status            text not null default 'draft',
  published_at      timestamptz,
  seo_title         text,
  seo_description   text,
  created_by        uuid references auth.users (id) on delete set null default auth.uid(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint articles_slug_key unique (slug),
  constraint articles_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint articles_slug_len check (char_length(slug) between 2 and 90),
  constraint articles_title_len check (char_length(btrim(title)) between 3 and 160),
  constraint articles_excerpt_len check (excerpt is null or char_length(excerpt) <= 400),
  constraint articles_content_len check (char_length(btrim(content)) between 20 and 60000),
  constraint articles_status_check check (status in ('draft', 'published')),
  constraint articles_seo_description_len
    check (seo_description is null or char_length(seo_description) <= 200),
  constraint articles_published_needs_date
    check (status <> 'published' or published_at is not null)
);

create index if not exists articles_status_published_idx
  on public.articles (status, published_at desc);
create index if not exists articles_category_idx
  on public.articles (category_id);
create index if not exists articles_title_trgm_idx
  on public.articles using gin (title extensions.gin_trgm_ops);

-- published_at is set by the database, never by the browser: the first time a
-- row becomes published, and again whenever it is published after a draft.
create or replace function public.set_article_published_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published'
     and (tg_op = 'INSERT' or old.status is distinct from 'published' or new.published_at is null) then
    new.published_at := coalesce(new.published_at, now());
  end if;
  if new.status = 'draft' then
    new.published_at := null;
  end if;
  return new;
end;
$$;

drop trigger if exists articles_set_published_at on public.articles;
create trigger articles_set_published_at
  before insert or update on public.articles
  for each row execute function public.set_article_published_at();

drop trigger if exists articles_set_updated_at on public.articles;
create trigger articles_set_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

drop trigger if exists article_categories_set_updated_at on public.article_categories;
create trigger article_categories_set_updated_at
  before update on public.article_categories
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- coverage_areas: governorates and cities the company actually serves
-- ---------------------------------------------------------------------
create table if not exists public.coverage_areas (
  id            uuid primary key default gen_random_uuid(),
  governorate   text not null,
  city          text,
  note          text,
  is_active     boolean not null default true,
  display_order integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint coverage_areas_governorate_len check (char_length(btrim(governorate)) between 2 and 60),
  constraint coverage_areas_city_len check (city is null or char_length(btrim(city)) between 2 and 80),
  constraint coverage_areas_note_len check (note is null or char_length(note) <= 200)
);

create unique index if not exists coverage_areas_unique_place
  on public.coverage_areas (governorate, coalesce(city, ''));
create index if not exists coverage_areas_order_idx
  on public.coverage_areas (display_order, governorate);

drop trigger if exists coverage_areas_set_updated_at on public.coverage_areas;
create trigger coverage_areas_set_updated_at
  before update on public.coverage_areas
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- site_settings: one row that drives every editable text on the site
-- ---------------------------------------------------------------------
create table if not exists public.site_settings (
  id                smallint primary key default 1,
  company_name      text not null default 'شركة النورس الألمانية لإبادة الحشرات والقوارض',
  tagline           text not null default 'بيتك آمن.. وراحتك تهمنا',
  logo_path         text,
  favicon_path      text,
  -- two separate numbers on purpose: one answers calls, the other is WhatsApp
  phone_calls       text,
  phone_whatsapp    text,
  email             text,
  address           text,
  working_hours     text,
  facebook_url      text,
  instagram_url     text,
  tiktok_url        text,
  hero_title        text,
  hero_subtitle     text,
  hero_cta_label    text,
  about_intro       text,
  about_mission     text,
  about_vision      text,
  about_values      text,
  footer_note       text,
  seo_title         text,
  seo_description   text,
  privacy_policy    text,
  -- private operational fields: never exposed to the public view
  notify_email      text,
  internal_notes    text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint site_settings_single_row check (id = 1),
  constraint site_settings_phone_calls_check
    check (phone_calls is null or phone_calls ~ '^\+?[0-9]{7,15}$'),
  constraint site_settings_phone_whatsapp_check
    check (phone_whatsapp is null or phone_whatsapp ~ '^\+?[0-9]{7,15}$'),
  constraint site_settings_email_check
    check (email is null or email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  constraint site_settings_seo_description_len
    check (seo_description is null or char_length(seo_description) <= 200)
);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- contact_messages: the CMS needs a subject, a read state and updated_at
-- ---------------------------------------------------------------------
alter table public.contact_messages
  add column if not exists subject      text,
  add column if not exists updated_at   timestamptz not null default now(),
  add column if not exists handled_by   uuid references auth.users (id) on delete set null;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'contact_messages_subject_len') then
    alter table public.contact_messages
      add constraint contact_messages_subject_len
      check (subject is null or char_length(subject) <= 160);
  end if;
end $$;

create index if not exists contact_messages_status_idx
  on public.contact_messages (status, created_at desc);
create index if not exists contact_messages_name_trgm_idx
  on public.contact_messages using gin (name extensions.gin_trgm_ops);
create index if not exists contact_messages_message_trgm_idx
  on public.contact_messages using gin (message extensions.gin_trgm_ops);

drop trigger if exists contact_messages_set_updated_at on public.contact_messages;
create trigger contact_messages_set_updated_at
  before update on public.contact_messages
  for each row execute function public.set_updated_at();

commit;
