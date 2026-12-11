# النشر على Vercel

كل ما في هذا الملف مُجهَّز ومُختبَر محليًا، ولم يُنفَّذ نشر عام. الخطوة الأخيرة تحتاج قرار صاحب المشروع.

## ما هو جاهز في المشروع

| الملف | الغرض |
| --- | --- |
| `vercel.json` | يحدد الإطار `vite`، أمر البناء `npm run build`، مجلد الخروج `dist`، وإعادة كتابة كل المسارات إلى `index.html` حتى تعمل روابط React Router عند فتحها مباشرة، مع كاش طويل لملفات `assets`. |
| `.vercelignore` | يمنع رفع `node_modules` و`dist` و`.env` وملفات اختبار قاعدة البيانات. |
| `package-lock.json` | متوافق مع `package.json`، و`npm ci` يعمل بلا تعديل. |

تم التحقق محليًا: `npm ci` ثم `npm run lint` ثم `npm run build` كلها نظيفة، وفتح `/admin/login` و`/admin/requests` و`/request-service` مباشرة يعمل (إعادة توجيه الحارس إلى `/admin/login` عند عدم وجود جلسة)، وملفات `assets` تُخدم بنوع `text/javascript` صحيح.

## متغيرات البيئة على Vercel

أضف في Project Settings → Environment Variables (لكل البيئات: Production وPreview وDevelopment):

```
VITE_SUPABASE_URL=https://kgppknqcqvmcsjgfkpkx.supabase.co
VITE_SUPABASE_ANON_KEY=<مفتاح anon من Project Settings → API Keys>
```

مفتاح `service_role` ممنوع تمامًا في أي متغير يبدأ بـ`VITE_` لأنه يظهر في كود المتصفح.

## خطوات النشر (تنفيذ صاحب المشروع أو بموافقته)

1. اربط مستودع المشروع أو ارفع المجلد إلى Vercel (Add New → Project).
2. Vercel يكتشف Vite تلقائيًا؛ تأكد من: Build Command `npm run build`، Output Directory `dist`.
3. أضف متغيري البيئة أعلاه قبل أول نشر.
4. Deploy. النطاق المجاني يكون مثل `al-nawras-german.vercel.app`، ويمكن ربط نطاق الشركة لاحقًا من Domains.

## بعد ظهور النطاق: إعدادات Supabase Auth

في Authentication → URL Configuration:

- **Site URL**: `https://<النطاق>`
- **Redirect URLs**: أضف `https://<النطاق>/**` و`https://<النطاق>/admin/login`

هذه القيم تخص روابط التأكيد واستعادة كلمة المرور مستقبلًا. تسجيل الدخول الحالي بالبريد وكلمة المرور يعمل بدونها، لكن ضبطها من البداية يمنع أخطاء لاحقة.

## تحقق بعد النشر

- افتح `/request-service` وأرسل طلبًا حقيقيًا، ثم تأكد من ظهوره في `/admin/requests`.
- افتح `/admin/requests` في نافذة خاصة بدون تسجيل دخول: يجب أن يحوّل إلى `/admin/login`.
- سجّل الدخول بحساب المدير وتأكد من ظهور الطلب والأرقام.
- من كونسول المتصفح: قراءة `service_requests` بمفتاح anon يجب أن تُرفض.

## ما لم يُنفَّذ بعد

- لا نشر عام، ولا نطاق، ولا إعداد Redirect URLs في Supabase (لأن النطاق غير موجود).
- بيانات التواصل الرسمية (الهاتف، واتساب، البريد، العنوان) لم تُعتمد بعد، والفوتر يذكر ذلك صراحةً.
