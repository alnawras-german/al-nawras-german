# إعداد Supabase — المرحلة الثانية

> **تم تنفيذ هذا الدليل بالفعل على مشروع `al-nawras-german` (`kgppknqcqvmcsjgfkpkx`).** الهجرات مطبقة، والخدمتان مضافتان، وحساب المدير `alnawrasgerman@gmail.com` منشأ ومؤكَّد ومرفوع إلى `admin`، والتسجيل العام مغلق. الخطوات هنا تبقى مرجعًا لإعادة الإعداد من الصفر أو لمشروع جديد.

اتبع الخطوات بالترتيب. كل ما هنا يتم بحساب الشركة فقط، ولا يوضع أي مفتاح سري في المحادثة.

## 1) إنشاء المشروع

1. سجّل الدخول على supabase.com بحساب جيميل الشركة.
2. New project: الاسم `al-nawras-german`، وأقرب منطقة لمصر (Frankfurt أو Ireland).
3. كلمة مرور قاعدة البيانات تُحفظ في مكان آمن (مدير كلمات المرور)، لا تُرسل في أي محادثة.

## 2) تشغيل ملفات قاعدة البيانات

من SQL Editor، ونفّذ الملفات بالترتيب ده بالتحديد:

1. `supabase/migrations/20261210120000_phase2_schema.sql`
2. `supabase/migrations/20261210120100_phase2_rls.sql`
3. `supabase/migrations/20261210120200_phase2_seed_services.sql`

أو من الطرفية لو عندك Supabase CLI: `supabase link` ثم `supabase db push`.

## 3) متغيرات البيئة

انسخ `.env.example` إلى `.env` واملأ القيمتين من Project Settings -> API:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=...
```

المفتاح المسموح في المتصفح هو anon فقط. `service_role` ممنوع تمامًا في أي متغير يبدأ بـ `VITE_`.

## 3.5) طريقة أسرع: ملف واحد

بدل لصق ثلاثة ملفات، الصق `supabase/setup-all.sql` كاملًا في SQL Editor واضغط Run مرة واحدة. هو نفسه الملفات الثلاثة بالترتيب، وآمن لإعادة التنفيذ، ولا يُنشئ مستخدمين ولا يغيّر إعدادات المصادقة.

## 4) إغلاق التسجيل العام

Authentication -> Sign In / Providers -> Email: أوقف "Allow new users to sign up".
Authentication -> Settings: أوقف "Enable signups".

ده اللي يمنع أي حد يعمل حساب بنفسه. حتى لو اتفتح بالغلط، أي حساب جديد بيتعمل بدور `pending` بلا أي صلاحية: ما يقرأش طلبات ولا رسائل، وما يقدرش يرقّي نفسه. الأدوار الحقيقية (`staff` و`admin`) بتتحدد يدويًا بس.

## 5) إنشاء أول مدير

1. Authentication -> Users -> Add user -> Create new user: بريد الشركة وكلمة مرور قوية، و"Auto Confirm User" مفعّل.
2. من SQL Editor:

```sql
update public.profiles
set role = 'admin', full_name = 'اسم المدير'
where id = (select id from auth.users where email = 'admin@example.com');
```

3. سجّل الدخول من `/admin/login`.

## 6) إضافة موظف

نفس الخطوة 1 لإنشاء المستخدم، وبعدها حدّد الدور `staff` يدويًا بنفس جملة `update` السابقة. أي مستخدم جديد يُنشأ بدور `pending` بلا صلاحية، ولا يُرقّى تلقائيًا أبدًا. الموظف يقرأ الطلبات ويغيّر الحالة ويضيف ملاحظات داخلية، وما يقدرش يعدّل بيانات العميل ولا يدير الخدمات.

## 7) التحقق بعد الإعداد

- افتح `/request-service` وأرسل طلبًا حقيقيًا، ثم تأكد إنه ظهر في `/admin/requests`.
- افتح `/admin/requests` من متصفح تاني من غير تسجيل دخول: لازم يوديك على `/admin/login`.
- من كونسول المتصفح، جرّب قراءة الطلبات بمفتاح anon: لازم ترجع صفر صفوف أو خطأ صلاحيات، مش بيانات.

## 8) المرحلة الثالثة: جداول المحتوى والتخزين

نفّذ أربعة ملفات الهجرة بعد ملفات المرحلة الثانية، بالترتيب (أو نفّذ `supabase/setup-all.sql` كاملًا مرة واحدة):

- `supabase/migrations/20261211010000_phase3_schema.sql` — أعمدة جديدة في `services`، وجداول `article_categories` و`articles` و`coverage_areas` و`site_settings`، وأعمدة في `contact_messages`.
- `supabase/migrations/20261211010100_phase3_rls.sql` — سياسات RLS على الجداول الجديدة، وعرض `site_settings_public` للقراءة العامة المحدودة.
- `supabase/migrations/20261211010200_phase3_storage.sql` — مخزن الصور `site-media` وسياساته.
- `supabase/migrations/20261211010300_phase3_seed.sql` — صف الإعدادات الأساسي وتصنيفات المقالات الثلاثة.

بعد التنفيذ تحقّق من:

1. **Storage** → يوجد مخزن اسمه `site-media` وحالته Public، الحد الأقصى 5MB، والأنواع المسموحة صور فقط. الكتابة فيه من لوحة التحكم بحساب المدير فقط.
2. **Table Editor** → `site_settings` فيه صف واحد بالمعرّف `1`، وفيه اسم الشركة والشعار ورقم المكالمات `01277113241` ورقم واتساب `01106148484`.
3. **الإعدادات** → بعد تسجيل الدخول من `/admin/settings` تقدر تعدّل كل بيانات التواصل والنصوص. الحقول الفارغة (العنوان وساعات العمل) تظهر في الموقع كسطر صريح «غير منشور»، لا كنص مُختلق.

> البريد `alnawrasgerman@gmail.com` موجود كقيمة مبدئية في الإعدادات. راجعه قبل النشر: هو البريد الظاهر للزائر في صفحة التواصل والفوتر.

## 9) توليد خريطة الموقع

`sitemap.xml` و`robots.txt` يُولَّدان تلقائيًا بعد `npm run build` (سكربت `scripts/generate-sitemap.mjs`). لتوليد خريطة صحيحة بروابط مطلقة، أضف نطاق الموقع في `.env`:

```
VITE_SITE_URL=https://example.com
```

بدون هذا المتغير يُبنى `robots.txt` فقط ويُطبع تحذير، والموقع يعمل طبيعيًا. عند النشر على Vercel أضف المتغير في Project Settings → Environment Variables ثم أعد البناء.
