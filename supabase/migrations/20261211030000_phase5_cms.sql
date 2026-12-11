-- ============================================================
-- المرحلة الخامسة — إدارة كاملة للمحتوى من لوحة التحكم
-- صور الهيرو وعن الشركة، أقسام الصفحة الرئيسية، مزايا وأسئلة كل خدمة، كاتب المقال.
-- آمن لإعادة التنفيذ.
-- ============================================================

-- 1) إعدادات الموقع: صور الصفحة الرئيسية وأقسامها
alter table public.site_settings
  add column if not exists hero_image_path  text,
  add column if not exists about_image_path text,
  add column if not exists show_services    boolean not null default true,
  add column if not exists show_why_us      boolean not null default true,
  add column if not exists show_coverage    boolean not null default true,
  add column if not exists show_articles    boolean not null default true,
  add column if not exists featured_services_limit integer not null default 6;

alter table public.site_settings
  drop constraint if exists site_settings_featured_limit_check;
alter table public.site_settings
  add constraint site_settings_featured_limit_check
  check (featured_services_limit between 1 and 12);

-- 2) الخدمات: المزايا والأسئلة الشائعة
alter table public.services
  add column if not exists benefits jsonb not null default '[]'::jsonb,
  add column if not exists faq      jsonb not null default '[]'::jsonb;

alter table public.services
  drop constraint if exists services_benefits_array;
alter table public.services
  add constraint services_benefits_array check (jsonb_typeof(benefits) = 'array');
alter table public.services
  drop constraint if exists services_faq_array;
alter table public.services
  add constraint services_faq_array check (jsonb_typeof(faq) = 'array');

-- 3) المقالات: اسم الكاتب عند اعتماده
alter table public.articles
  add column if not exists author_name text;

alter table public.articles
  drop constraint if exists articles_author_len;
alter table public.articles
  add constraint articles_author_len
  check (author_name is null or char_length(btrim(author_name)) between 2 and 80);

-- 4) العرض العام: يشمل صور الصفحة الرئيسية وأعلام الأقسام فقط (لا شيء داخلي)
--    الأعمدة الجديدة تُضاف في وسط القائمة، و«create or replace» لا يسمح بذلك،
--    لذلك يُعاد إنشاء العرض ثم تُمنح الصلاحية من جديد.
drop view if exists public.site_settings_public;
create view public.site_settings_public as
select
  id, company_name, tagline, logo_path, favicon_path,
  hero_image_path, about_image_path,
  phone_calls, phone_whatsapp, email, address, working_hours,
  facebook_url, instagram_url, tiktok_url,
  hero_title, hero_subtitle, hero_cta_label,
  about_intro, about_mission, about_vision, about_values,
  footer_note, seo_title, seo_description, privacy_policy,
  show_services, show_why_us, show_coverage, show_articles, featured_services_limit,
  updated_at
from public.site_settings;

grant select on public.site_settings_public to anon, authenticated;

-- 5) مزايا وأسئلة الخدمات الست (نصوص وصفية + الادعاءات الثلاثة المسموح بها فقط)
update public.services set
  benefits = jsonb_build_array(
    jsonb_build_object('title', 'ضمان ٥ سنوات', 'text', 'ضمان مكتوب على الخدمة بعد تنفيذها.'),
    jsonb_build_object('title', 'استجابة خلال ٢٤ ساعة', 'text', 'نرد على طلبك ونحدد الموعد خلال ٢٤ ساعة من وصوله.'),
    jsonb_build_object('title', 'مواد معتمدة', 'text', 'نستخدم مواد معتمدة ومناسبة لنوع الإصابة والمكان.'),
    jsonb_build_object('title', 'متابعة بعد التنفيذ', 'text', 'زيارة متابعة للتأكد من اختفاء الإصابة.')
  ),
  faq = jsonb_build_array(
    jsonb_build_object('q', 'هل أحتاج إلى مغادرة المنزل أثناء التنفيذ؟', 'a', 'حسب نوع المعالجة والمساحة. نبلغك قبل الزيارة بما يجب فعله، ومدة البقاء خارج المكان إن لزمت.'),
    jsonb_build_object('q', 'كم تستغرق الزيارة؟', 'a', 'من نصف ساعة إلى ساعتين حسب حجم المكان ودرجة الإصابة، ويُحدَّد ذلك في المعاينة.'),
    jsonb_build_object('q', 'ماذا لو ظهرت الإصابة مرة أخرى؟', 'a', 'المتابعة مشمولة، ونعود للمعالجة وفق شروط الضمان المكتوب.')
  ),
  updated_at = now()
where slug in ('cockroach-control','ant-control','bed-bugs-control','flies-control','mosquitoes-control','rodents-control');

-- أسئلة خاصة بكل خدمة تُضاف فوق الأسئلة العامة
update public.services set faq = jsonb_build_array(
    jsonb_build_object('q', 'كم زيارة تحتاج مكافحة بق الفراش؟', 'a', 'غالبًا أكثر من زيارة، لأن البق يختبئ في الفواصل والمراتب. عدد الزيارات يُحدَّد بعد المعاينة.'),
    jsonb_build_object('q', 'هل يجب غسل المفروشات؟', 'a', 'نعم، نعطيك إرشادات الغسيل والحرارة المناسبة بين الزيارات.')
  ) || faq, updated_at = now()
where slug = 'bed-bugs-control';

update public.services set faq = jsonb_build_array(
    jsonb_build_object('q', 'هل المعالجة آمنة مع وجود أطفال أو حيوانات؟', 'a', 'نستخدم مواد معتمدة ونحدد إجراءات السلامة المناسبة، ونبلغك بما يجب فعله قبل وبعد الزيارة.')
  ) || faq, updated_at = now()
where slug in ('cockroach-control','ant-control','flies-control','mosquitoes-control');

update public.services set faq = jsonb_build_array(
    jsonb_build_object('q', 'هل تُغلق نقاط دخول القوارض؟', 'a', 'نعم، ضمن الخدمة نحدد نقاط الدخول ونغلقها، مع إرشادات لتقليل الجذب بعد الزيارة.')
  ) || faq, updated_at = now()
where slug = 'rodents-control';
