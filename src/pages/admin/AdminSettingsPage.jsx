import { useEffect, useState } from 'react'
import Container from '@/components/ui/Container'
import ImageUpload from '@/components/ui/ImageUpload'
import { useAuth } from '@/hooks/useAuth'
import { useSettings } from '@/hooks/useSettings'
import { fetchAdminSettings, updateSettings } from '@/services/settingsService'

const inputClass =
  'w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400/60'

const PHONE = /^\+?[0-9]{7,15}$/
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

const FIELDS = {
  identity: ['company_name', 'tagline', 'logo_path', 'favicon_path'],
  contact: ['phone_calls', 'phone_whatsapp', 'email', 'address', 'working_hours'],
  social: ['facebook_url', 'instagram_url', 'tiktok_url'],
  hero: ['hero_title', 'hero_subtitle', 'hero_cta_label', 'hero_image_path', 'about_image_path'],
  about: ['about_intro', 'about_mission', 'about_vision', 'about_values'],
  seo: ['seo_title', 'seo_description', 'footer_note'],
  privacy: ['privacy_policy'],
  home: ['show_services', 'show_why_us', 'show_coverage', 'show_articles', 'featured_services_limit'],
  internal: ['notify_email', 'internal_notes'],
}

function pickForm(settings) {
  const form = {}
  Object.values(FIELDS).flat().forEach((key) => {
    form[key] = settings?.[key] ?? ''
  })
  return form
}

function Section({ title, description, children }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
      <h2 className="text-base text-white">{title}</h2>
      {description ? <p className="mt-1 text-[11px] text-navy-100/50">{description}</p> : null}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  )
}

function Field({ label, hint, error, className, children }) {
  return (
    <label className={`grid gap-1.5 text-xs text-navy-100/70 ${className ?? ''}`}>
      {label}
      {children}
      {hint && !error ? <span className="text-[11px] text-navy-100/40">{hint}</span> : null}
      {error ? <span className="text-[11px] text-rose-300">{error}</span> : null}
    </label>
  )
}

export default function AdminSettingsPage() {
  const { role } = useAuth()
  const { reload } = useSettings()
  const isAdmin = role === 'admin'

  const [form, setForm] = useState(pickForm(null))
  const [state, setState] = useState('loading')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    ;(async () => {
      const result = await fetchAdminSettings()
      if (!active) return
      if (!result.ok || !result.settings) {
        setState('error')
        setMessage(result.message ?? 'تعذّر تحميل الإعدادات.')
        return
      }
      setForm(pickForm(result.settings))
      setState('ready')
    })()
    return () => {
      active = false
    }
  }, [])

  const setField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  const save = async (event) => {
    event.preventDefault()
    if (saving) return

    const found = {}
    if (form.company_name.trim().length < 2) found.company_name = 'اسم الشركة مطلوب.'
    if (form.phone_calls && !PHONE.test(form.phone_calls.trim())) found.phone_calls = 'رقم غير صالح.'
    if (form.phone_whatsapp && !PHONE.test(form.phone_whatsapp.trim())) found.phone_whatsapp = 'رقم غير صالح.'
    if (form.email && !EMAIL.test(form.email.trim())) found.email = 'بريد غير صالح.'
    if (form.notify_email && !EMAIL.test(form.notify_email.trim())) found.notify_email = 'بريد غير صالح.'
    if (form.seo_description && form.seo_description.trim().length > 200) {
      found.seo_description = 'حتى ٢٠٠ حرف.'
    }
    setErrors(found)
    if (Object.keys(found).length) return

    setSaving(true)
    setMessage('')
    const patch = {}
    Object.entries(form).forEach(([key, value]) => {
      patch[key] = typeof value === 'string' ? value.trim() : value
    })

    const response = await updateSettings(patch)
    setSaving(false)
    if (!response.ok) {
      setMessage(response.message ?? 'تعذّر الحفظ.')
      return
    }
    setMessage('تم حفظ الإعدادات، وظهرت التغييرات في الموقع.')
    reload()
  }

  if (state === 'loading') {
    return (
      <Container className="py-10">
        <p className="text-sm text-navy-100/60">جارٍ تحميل الإعدادات…</p>
      </Container>
    )
  }

  if (!isAdmin) {
    return (
      <Container className="py-10">
        <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-navy-100/70">
          إعدادات الموقع متاحة للمدير فقط.
        </p>
      </Container>
    )
  }

  return (
    <Container className="py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl text-white sm:text-3xl">إعدادات الموقع</h1>
          <p className="mt-2 max-w-xl text-sm text-navy-100/60">
            كل نص في الموقع يُعدَّل من هنا. رقم المكالمات ورقم الواتساب منفصلان عن قصد.
          </p>
        </div>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="rounded-full bg-gold-400 px-5 py-2.5 text-sm font-semibold text-navy-950 transition hover:bg-gold-300 disabled:opacity-60"
        >
          {saving ? 'جارٍ الحفظ…' : 'حفظ الإعدادات'}
        </button>
      </div>

      {message ? (
        <p role="status" className="mt-5 rounded-2xl border border-gold-400/30 bg-gold-400/10 px-4 py-3 text-xs text-gold-200">
          {message}
        </p>
      ) : null}

      <form onSubmit={save} className="mt-6 space-y-5">
        <Section title="هوية الشركة" description="الاسم والشعار كما يظهران في الموقع.">
          <Field label="اسم الشركة" error={errors.company_name}>
            <input value={form.company_name} onChange={setField('company_name')} className={inputClass} />
          </Field>
          <Field label="الشعار النصي (Tagline)">
            <input value={form.tagline} onChange={setField('tagline')} className={inputClass} />
          </Field>
          <ImageUpload
            tone="dark"
            label="اللوجو"
            folder="brand"
            value={form.logo_path}
            onChange={(path) => setForm((current) => ({ ...current, logo_path: path }))}
          />
          <ImageUpload
            tone="dark"
            label="أيقونة الموقع (Favicon)"
            folder="brand"
            value={form.favicon_path}
            onChange={(path) => setForm((current) => ({ ...current, favicon_path: path }))}
          />
        </Section>

        <Section
          title="بيانات التواصل"
          description="رقم المكالمات يُستخدم في أزرار الاتصال فقط، ورقم الواتساب في أزرار واتساب فقط."
        >
          <Field label="رقم المكالمات" error={errors.phone_calls} hint="مثال: 01277113241">
            <input dir="ltr" value={form.phone_calls} onChange={setField('phone_calls')} className={inputClass} />
          </Field>
          <Field label="رقم الواتساب" error={errors.phone_whatsapp} hint="مثال: 01106148484">
            <input
              dir="ltr"
              value={form.phone_whatsapp}
              onChange={setField('phone_whatsapp')}
              className={inputClass}
            />
          </Field>
          <Field label="البريد الإلكتروني" error={errors.email}>
            <input dir="ltr" value={form.email} onChange={setField('email')} className={inputClass} />
          </Field>
          <Field label="العنوان" hint="اتركه فارغًا حتى يُعتمد عنوان رسمي.">
            <input value={form.address} onChange={setField('address')} className={inputClass} />
          </Field>
          <Field label="مواعيد العمل" className="sm:col-span-2">
            <input value={form.working_hours} onChange={setField('working_hours')} className={inputClass} />
          </Field>
        </Section>

        <Section title="روابط التواصل الاجتماعي" description="اتركها فارغة إن لم تكن الصفحات موجودة.">
          <Field label="فيسبوك">
            <input dir="ltr" value={form.facebook_url} onChange={setField('facebook_url')} className={inputClass} />
          </Field>
          <Field label="إنستجرام">
            <input dir="ltr" value={form.instagram_url} onChange={setField('instagram_url')} className={inputClass} />
          </Field>
          <Field label="تيك توك">
            <input dir="ltr" value={form.tiktok_url} onChange={setField('tiktok_url')} className={inputClass} />
          </Field>
        </Section>

        <Section title="الصفحة الرئيسية" description="نصوص القسم الأول من الرئيسية.">
          <Field label="العنوان الرئيسي">
            <input value={form.hero_title} onChange={setField('hero_title')} className={inputClass} />
          </Field>
          <Field label="النص التوضيحي">
            <input value={form.hero_subtitle} onChange={setField('hero_subtitle')} className={inputClass} />
          </Field>
          <Field label="نص زر الطلب">
            <input value={form.hero_cta_label} onChange={setField('hero_cta_label')} className={inputClass} />
          </Field>
          <ImageUpload
            tone="dark"
            label="صورة الهيرو"
            folder="hero"
            className="sm:col-span-2"
            value={form.hero_image_path}
            onChange={(path) => setForm((current) => ({ ...current, hero_image_path: path }))}
          />
        </Section>

        <Section title="أقسام الصفحة الرئيسية" description="تحكّم في ظهور الأقسام وعدد الخدمات المعروضة.">
          {[
            ['show_services', 'قسم الخدمات'],
            ['show_why_us', 'قسم لماذا النورس'],
            ['show_coverage', 'قسم التغطية'],
            ['show_articles', 'قسم المقالات'],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-xs text-navy-100/80">
              <input
                type="checkbox"
                checked={form[key] !== false}
                onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.checked }))}
                className="size-4 rounded border-white/20 bg-white/5"
              />
              {label}
            </label>
          ))}
          <Field label="عدد الخدمات المعروضة في الرئيسية" hint="من ١ إلى ١٢">
            <input
              type="number"
              min="1"
              max="12"
              dir="ltr"
              value={form.featured_services_limit}
              onChange={setField('featured_services_limit')}
              className={inputClass}
            />
          </Field>
        </Section>

        <Section title="عن الشركة" description="تُعرض في الرئيسية وصفحة عن الشركة.">
          <ImageUpload
            tone="dark"
            label="صورة صفحة عن الشركة"
            folder="about"
            className="sm:col-span-2"
            value={form.about_image_path}
            onChange={(path) => setForm((current) => ({ ...current, about_image_path: path }))}
          />
          <Field label="نبذة" className="sm:col-span-2">
            <textarea rows={3} value={form.about_intro} onChange={setField('about_intro')} className={inputClass} />
          </Field>
          <Field label="رسالتنا" className="sm:col-span-2">
            <textarea rows={3} value={form.about_mission} onChange={setField('about_mission')} className={inputClass} />
          </Field>
          <Field label="رؤيتنا" className="sm:col-span-2">
            <textarea rows={3} value={form.about_vision} onChange={setField('about_vision')} className={inputClass} />
          </Field>
          <Field label="قيمنا" className="sm:col-span-2" hint="كل قيمة في سطر، ويمكن البدء بـ - لقائمة.">
            <textarea rows={5} value={form.about_values} onChange={setField('about_values')} className={inputClass} />
          </Field>
        </Section>

        <Section title="SEO والفوتر">
          <Field label="عنوان الصفحة في البحث">
            <input value={form.seo_title} onChange={setField('seo_title')} className={inputClass} />
          </Field>
          <Field label="وصف الصفحة" error={errors.seo_description}>
            <input value={form.seo_description} onChange={setField('seo_description')} className={inputClass} />
          </Field>
          <Field label="نص الفوتر" className="sm:col-span-2">
            <input value={form.footer_note} onChange={setField('footer_note')} className={inputClass} />
          </Field>
        </Section>

        <Section title="سياسة الخصوصية" description="تظهر في صفحة سياسة الخصوصية.">
          <Field label="النص" className="sm:col-span-2" hint="سطر فارغ بين الفقرات.">
            <textarea
              rows={12}
              value={form.privacy_policy}
              onChange={setField('privacy_policy')}
              className={inputClass}
            />
          </Field>
        </Section>

        <Section title="حقول داخلية" description="لا تظهر للزوار إطلاقًا.">
          <Field label="بريد إشعارات الطلبات" error={errors.notify_email}>
            <input dir="ltr" value={form.notify_email} onChange={setField('notify_email')} className={inputClass} />
          </Field>
          <Field label="ملاحظات تشغيلية">
            <textarea rows={3} value={form.internal_notes} onChange={setField('internal_notes')} className={inputClass} />
          </Field>
        </Section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-gold-400 px-6 py-2.5 text-sm font-semibold text-navy-950 transition hover:bg-gold-300 disabled:opacity-60"
          >
            {saving ? 'جارٍ الحفظ…' : 'حفظ الإعدادات'}
          </button>
        </div>
      </form>
    </Container>
  )
}
