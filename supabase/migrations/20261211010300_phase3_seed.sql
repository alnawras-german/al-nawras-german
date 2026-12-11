-- =====================================================================
-- al-nawras-german  |  Phase 3  |  Migration 4 of 4: starter content
-- Only what the company has confirmed, plus editable template text that
-- carries no claims about history, certificates or licences.
-- Re-runnable: every statement is idempotent.
-- =====================================================================
begin;

-- Contact numbers, exactly as confirmed by the owner:
-- 01277113241 answers phone calls only, 01106148484 is WhatsApp only.
update public.site_settings
set company_name   = 'شركة النورس الألمانية لإبادة الحشرات والقوارض',
    tagline        = 'بيتك آمن.. وراحتك تهمنا',
    phone_calls    = '01277113241',
    phone_whatsapp = '01106148484',
    email          = coalesce(email, 'alnawrasgerman@gmail.com'),
    -- address and working hours stay empty until the owner confirms them
    hero_title     = coalesce(nullif(btrim(hero_title), ''), 'حماية بيتك من الحشرات والقوارض'),
    hero_subtitle  = coalesce(nullif(btrim(hero_subtitle), ''),
      'زيارة معاينة، ثم تنفيذ للإبادة، ثم متابعة للتأكد من النتيجة — داخل المنازل والمنشآت.'),
    hero_cta_label = coalesce(nullif(btrim(hero_cta_label), ''), 'اطلب خدمة'),
    about_intro    = coalesce(nullif(btrim(about_intro), ''),
      'شركة النورس الألمانية متخصصة في إبادة الحشرات والقوارض. نستقبل طلبك، نعاين المكان، وننفّذ خطة إبادة مناسبة لنوع الإصابة وحجم المكان.'),
    about_mission  = coalesce(nullif(btrim(about_mission), ''),
      'أن نصل إلى بيت خالٍ من الحشرات والقوارض بأقل إزعاج ممكن لسكانه، وبخطوات واضحة يعرفها العميل قبل أن تبدأ.'),
    about_vision   = coalesce(nullif(btrim(about_vision), ''),
      'أن نكون الاختيار الأول في مدننا لمن يبحث عن خدمة إبادة يتعامل معها بجدية ووضوح.'),
    about_values   = coalesce(nullif(btrim(about_values), ''),
      E'الوضوح: نلتزم بما نستطيع تنفيذه ونشرح الخطوات قبل البدء.\nالالتزام: نعود للمتابعة بدل أن نكتفي بزيارة واحدة.\nالنظافة: نترك المكان كما يجب أن يكون بعد التنفيذ.'),
    footer_note    = coalesce(nullif(btrim(footer_note), ''), 'جميع الحقوق محفوظة.'),
    seo_title      = coalesce(nullif(btrim(seo_title), ''),
      'شركة النورس الألمانية لإبادة الحشرات والقوارض'),
    seo_description = coalesce(nullif(btrim(seo_description), ''),
      'إبادة الحشرات والقوارض داخل المنازل والمنشآت: معاينة، تنفيذ، ومتابعة. اطلب خدمة من موقع الشركة.'),
    privacy_policy = coalesce(nullif(btrim(privacy_policy), ''),
      E'نحن نجمع الحد الأدنى من البيانات اللازمة للتواصل معك بشأن طلبك.\n\n'
      'ما نجمعه: الاسم، رقم الهاتف، المدينة أو المنطقة، ووصف المشكلة أو نص رسالتك. وإذا كتبت بريدك الإلكتروني نستخدمه للرد فقط.\n\n'
      'لماذا نجمعه: للتواصل معك بخصوص طلب الخدمة أو الرسالة، ولتنظيم العمل داخل الشركة.\n\n'
      'من يطّلع عليه: فريق الشركة المسؤول عن الطلبات فقط. لا نبيع بياناتك ولا نشاركها مع جهات أخرى لأغراض تسويقية.\n\n'
      'مدة الاحتفاظ: نحتفظ بالطلب للمدة اللازمة لمتابعته ولأرشفة أعمال الشركة، ويمكنك طلب حذفه في أي وقت.\n\n'
      'حقوقك: يمكنك أن تطلب الاطلاع على بياناتك أو تصحيحها أو حذفها بالتواصل معنا على بيانات التواصل المنشورة في صفحة الاتصال.\n\n'
      'ملاحظة: هذه الصفحة نص تمهيدي يعرض سياسة الشركة الحالية، ويجب مراجعته قانونيًا قبل الاعتماد النهائي.')
where id = 1;

insert into public.article_categories (name, slug, description, display_order)
values
  ('نصائح وقاية', 'prevention-tips', 'خطوات تقلل فرص ظهور الحشرات والقوارض في المنزل.', 10),
  ('صحة وسلامة', 'health-safety', 'ما يجب معرفته قبل التنفيذ وبعده، وكيف تتعامل مع المكان.', 20),
  ('معلومات عن الحشرات والقوارض', 'pests-info', 'تعريف بالأنواع الشائعة وعلامات الإصابة.', 30)
on conflict (slug) do nothing;

commit;
