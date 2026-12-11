import { useEffect, useState } from 'react'
import Container from '@/components/ui/Container'
import Icon from '@/components/ui/Icon'
import ImageUpload from '@/components/ui/ImageUpload'
import { useAuth } from '@/hooks/useAuth'
import {
  createService,
  deleteService,
  fetchAllServices,
  setServiceActive,
  updateService,
} from '@/services/servicesService'

const EMPTY_FORM = {
  name: '',
  slug: '',
  short_description: '',
  description: '',
  full_description: '',
  image_path: '',
  seo_title: '',
  seo_description: '',
  display_order: 0,
  is_active: true,
  benefits_text: '',
  faq_text: '',
}

/** سطر «عنوان | نص» لكل ميزة، وسطر «سؤال | جواب» لكل سؤال. */
function parsePairs(text, firstKey, secondKey) {
  return String(text ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [first, ...rest] = line.split('|')
      return { [firstKey]: first.trim(), [secondKey]: rest.join('|').trim() }
    })
    .filter((item) => item[firstKey])
}

function pairsToText(list, firstKey, secondKey) {
  return (Array.isArray(list) ? list : []).map((item) => `${item[firstKey] ?? ''} | ${item[secondKey] ?? ''}`).join('\n')
}

/** معرّف لاتيني مقبول من قيد قاعدة البيانات: حروف صغيرة وأرقام وشُرط. */
function normalizeSlug(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

function validate(form) {
  const errors = {}
  const name = form.name.trim()
  const slug = normalizeSlug(form.slug || form.name)

  if (name.length < 2 || name.length > 120) errors.name = 'اسم الخدمة بين حرفين و١٢٠ حرفًا.'
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length < 2 || slug.length > 80) {
    errors.slug = 'المعرّف بحروف إنجليزية صغيرة وأرقام وشُرط، مثل pest-control.'
  }
  if (form.short_description && form.short_description.trim().length > 300) {
    errors.short_description = 'الوصف المختصر حتى ٣٠٠ حرف.'
  }
  if (!Number.isInteger(Number(form.display_order)) || Number(form.display_order) < 0) {
    errors.display_order = 'الترتيب رقم صحيح غير سالب.'
  }
  if (form.description && form.description.trim().length > 2000) {
    errors.description = 'الوصف التفصيلي حتى ٢٠٠٠ حرف.'
  }
  if (form.seo_title && form.seo_title.trim().length > 160) {
    errors.seo_title = 'عنوان SEO حتى ١٦٠ حرفًا.'
  }
  if (form.seo_description && form.seo_description.trim().length > 200) {
    errors.seo_description = 'وصف SEO حتى ٢٠٠ حرف.'
  }

  return { errors, valid: Object.keys(errors).length === 0, slug }
}

export default function AdminServicesPage() {
  const { role } = useAuth()
  const isAdmin = role === 'admin'

  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')

  const [refreshToken, setRefreshToken] = useState(0)

  useEffect(() => {
    let active = true

    fetchAllServices().then((response) => {
      if (!active) return
      setLoading(false)
      if (!response.ok) {
        setLoadError(response.message ?? 'تعذّر تحميل الخدمات.')
        setServices([])
        return
      }
      setLoadError('')
      setServices(response.services)
    })

    return () => {
      active = false
    }
  }, [refreshToken])

  const refresh = () => {
    setLoading(true)
    setRefreshToken((value) => value + 1)
  }

  const openCreate = () => {
    setEditing('new')
    setForm(EMPTY_FORM)
    setErrors({})
    setFormError('')
  }

  const openEdit = (service) => {
    setEditing(service.id)
    setForm({
      name: service.name,
      slug: service.slug,
      short_description: service.short_description ?? '',
      description: service.description ?? '',
      full_description: service.full_description ?? '',
      image_path: service.image_path ?? '',
      seo_title: service.seo_title ?? '',
      seo_description: service.seo_description ?? '',
      display_order: service.display_order ?? 0,
      is_active: service.is_active,
      benefits_text: pairsToText(service.benefits, 'title', 'text'),
      faq_text: pairsToText(service.faq, 'q', 'a'),
    })
    setErrors({})
    setFormError('')
  }

  const closeForm = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setErrors({})
    setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (saving) return

    const result = validate(form)
    setErrors(result.errors)
    if (!result.valid) return

    setSaving(true)
    setFormError('')

    const payload = {
      name: form.name.trim(),
      slug: result.slug,
      short_description: form.short_description.trim(),
      description: form.description.trim(),
      full_description: form.full_description.trim(),
      image_path: form.image_path,
      seo_title: form.seo_title.trim(),
      seo_description: form.seo_description.trim(),
      display_order: Number(form.display_order),
      is_active: form.is_active,
      benefits: parsePairs(form.benefits_text, 'title', 'text'),
      faq: parsePairs(form.faq_text, 'q', 'a'),
    }

    const response = editing === 'new' ? await createService(payload) : await updateService(editing, payload)

    setSaving(false)

    if (!response.ok) {
      setFormError(response.message ?? 'تعذّر حفظ الخدمة.')
      return
    }

    setNotice(editing === 'new' ? 'تمت إضافة الخدمة.' : 'تم حفظ التعديلات.')
    closeForm()
    refresh()
  }

  const handleToggle = async (service) => {
    setNotice('')
    const response = await setServiceActive(service.id, !service.is_active)
    if (!response.ok) {
      setNotice(response.message ?? 'تعذّر تحديث حالة الخدمة.')
      return
    }
    setNotice(service.is_active ? 'تم تعطيل الخدمة، ولن تظهر في نموذج الطلب.' : 'تم تفعيل الخدمة.')
    refresh()
  }

  const handleDelete = async (service) => {
    if (!isAdmin) return
    const confirmed = window.confirm(`حذف خدمة «${service.name}»؟ لا يمكن التراجع.`)
    if (!confirmed) return

    setNotice('')
    const response = await deleteService(service.id)
    if (!response.ok) {
      setNotice(response.message ?? 'تعذّر حذف الخدمة.')
      return
    }
    setNotice('تم حذف الخدمة.')
    refresh()
  }

  return (
    <Container className="py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl text-white sm:text-3xl">إدارة الخدمات</h1>
          <p className="mt-2 max-w-xl text-sm text-navy-100/60">
            الخدمات المفعّلة هي التي تظهر في نموذج طلب الخدمة. التعطيل يخفيها عن العملاء دون حذف بياناتها.
          </p>
        </div>
        {isAdmin ? (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-5 py-2.5 text-sm font-semibold text-navy-950 transition hover:bg-gold-300"
          >
            <Icon name="spark" className="size-4" strokeWidth={2} />
            خدمة جديدة
          </button>
        ) : null}
      </div>

      {!isAdmin ? (
        <p className="mt-6 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-navy-100/70">
          إضافة الخدمات وتعديلها متاحة للمدير فقط. يمكنك مراجعة الخدمات المفعّلة من هذه الصفحة.
        </p>
      ) : null}

      {notice ? (
        <p role="status" className="mt-6 rounded-2xl border border-gold-400/30 bg-gold-400/10 px-4 py-3 text-xs text-gold-200">
          {notice}
        </p>
      ) : null}

      {loadError ? (
        <div role="alert" className="mt-6 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {loadError}
        </div>
      ) : null}

      <div className="mt-6 overflow-hidden rounded-3xl border border-white/10">
        <table className="w-full text-start text-sm">
          <thead className="bg-white/5 text-[11px] uppercase tracking-wider text-navy-100/50">
            <tr>
              <th className="px-4 py-3 text-start font-medium">الخدمة</th>
              <th className="hidden px-4 py-3 text-start font-medium sm:table-cell">المعرّف</th>
              <th className="hidden px-4 py-3 text-start font-medium md:table-cell">الترتيب</th>
              <th className="px-4 py-3 text-start font-medium">الحالة</th>
              <th className="px-4 py-3 text-start font-medium">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-navy-100/60">
                  جارٍ تحميل الخدمات…
                </td>
              </tr>
            ) : services.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-navy-100/60">
                  لا توجد خدمات بعد.
                </td>
              </tr>
            ) : (
              services.map((service) => (
                <tr key={service.id} className="align-top">
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{service.name}</p>
                    {service.short_description ? (
                      <p className="mt-1 text-xs text-navy-100/50">{service.short_description}</p>
                    ) : null}
                  </td>
                  <td className="hidden px-4 py-3 font-mono text-xs text-navy-100/60 sm:table-cell" dir="ltr">
                    {service.slug}
                  </td>
                  <td className="hidden px-4 py-3 text-xs text-navy-100/60 md:table-cell">
                    {service.display_order}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        service.is_active
                          ? 'rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] text-emerald-300'
                          : 'rounded-full bg-white/5 px-3 py-1 text-[11px] text-navy-100/50'
                      }
                    >
                      {service.is_active ? 'مفعّلة' : 'معطّلة'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {isAdmin ? (
                        <>
                          <button
                            type="button"
                            onClick={() => openEdit(service)}
                            className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-navy-100/80 transition hover:bg-white/10 hover:text-white"
                          >
                            تعديل
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggle(service)}
                            className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-navy-100/80 transition hover:bg-white/10 hover:text-white"
                          >
                            {service.is_active ? 'تعطيل' : 'تفعيل'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(service)}
                            className="rounded-full border border-rose-400/30 px-3 py-1 text-[11px] text-rose-200 transition hover:bg-rose-500/10"
                          >
                            حذف
                          </button>
                        </>
                      ) : (
                        <span className="text-[11px] text-navy-100/40">للمدير فقط</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-navy-950/80 p-4 sm:items-center">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg rounded-3xl border border-white/10 bg-navy-950 p-6 shadow-2xl"
            aria-label={editing === 'new' ? 'إضافة خدمة' : 'تعديل خدمة'}
          >
            <h2 className="text-lg text-white">{editing === 'new' ? 'خدمة جديدة' : 'تعديل الخدمة'}</h2>

            <div className="mt-5 grid gap-4">
              <label className="grid gap-1.5 text-xs text-navy-100/70">
                اسم الخدمة
                <input
                  id="service-name"
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400/60"
                />
                {errors.name ? <span className="text-[11px] text-rose-300">{errors.name}</span> : null}
              </label>

              <label className="grid gap-1.5 text-xs text-navy-100/70">
                المعرّف (بالإنجليزية)
                <input
                  id="service-slug"
                  dir="ltr"
                  value={form.slug}
                  onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))}
                  className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400/60"
                  placeholder="pest-control"
                />
                {errors.slug ? <span className="text-[11px] text-rose-300">{errors.slug}</span> : null}
              </label>

              <label className="grid gap-1.5 text-xs text-navy-100/70">
                وصف مختصر
                <textarea
                  id="service-description"
                  rows={3}
                  value={form.short_description}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, short_description: event.target.value }))
                  }
                  className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400/60"
                />
                {errors.short_description ? (
                  <span className="text-[11px] text-rose-300">{errors.short_description}</span>
                ) : null}
              </label>

              <label className="grid gap-1.5 text-xs text-navy-100/70">
                وصف تفصيلي (يظهر في صفحة الخدمة)
                <textarea
                  id="service-long-description"
                  rows={5}
                  value={form.description}
                  onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                  className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400/60"
                />
                {errors.description ? (
                  <span className="text-[11px] text-rose-300">{errors.description}</span>
                ) : null}
              </label>

              <ImageUpload
                tone="dark"
                label="صورة الخدمة"
                folder="services"
                value={form.image_path}
                onChange={(path) => setForm((current) => ({ ...current, image_path: path }))}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-xs text-navy-100/70 sm:col-span-2">
                  المزايا — سطر لكل ميزة بصيغة: العنوان | الشرح
                  <textarea
                    rows={4}
                    value={form.benefits_text}
                    onChange={(event) => setForm((current) => ({ ...current, benefits_text: event.target.value }))}
                    className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400/60"
                    placeholder="ضمان ٥ سنوات | ضمان مكتوب على الخدمة بعد تنفيذها."
                  />
                </label>
                <label className="grid gap-1.5 text-xs text-navy-100/70 sm:col-span-2">
                  الأسئلة الشائعة — سطر لكل سؤال بصيغة: السؤال | الجواب
                  <textarea
                    rows={4}
                    value={form.faq_text}
                    onChange={(event) => setForm((current) => ({ ...current, faq_text: event.target.value }))}
                    className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400/60"
                    placeholder="كم تستغرق الزيارة؟ | من نصف ساعة إلى ساعتين حسب حجم المكان."
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-xs text-navy-100/70">
                  عنوان SEO (اختياري)
                  <input
                    dir="auto"
                    value={form.seo_title}
                    onChange={(event) => setForm((current) => ({ ...current, seo_title: event.target.value }))}
                    className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400/60"
                  />
                  {errors.seo_title ? <span className="text-[11px] text-rose-300">{errors.seo_title}</span> : null}
                </label>
                <label className="grid gap-1.5 text-xs text-navy-100/70">
                  وصف SEO (اختياري)
                  <input
                    dir="auto"
                    value={form.seo_description}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, seo_description: event.target.value }))
                    }
                    className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400/60"
                  />
                  {errors.seo_description ? (
                    <span className="text-[11px] text-rose-300">{errors.seo_description}</span>
                  ) : null}
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <label className="grid gap-1.5 text-xs text-navy-100/70">
                  الترتيب
                  <input
                    id="service-order"
                    type="number"
                    min="0"
                    value={form.display_order}
                    onChange={(event) => setForm((current) => ({ ...current, display_order: event.target.value }))}
                    className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400/60"
                  />
                  {errors.display_order ? (
                    <span className="text-[11px] text-rose-300">{errors.display_order}</span>
                  ) : null}
                </label>

                <label className="flex items-center gap-2 self-end pb-2 text-xs text-navy-100/70">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.checked }))}
                    className="size-4 rounded border-white/20 bg-white/5"
                  />
                  مفعّلة في نموذج الطلب
                </label>
              </div>
            </div>

            {formError ? (
              <p role="alert" className="mt-4 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-200">
                {formError}
              </p>
            ) : null}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-full border border-white/15 px-4 py-2 text-xs text-navy-100/70 transition hover:bg-white/5"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-gold-400 px-5 py-2 text-xs font-semibold text-navy-950 transition hover:bg-gold-300 disabled:opacity-60"
              >
                {saving ? 'جارٍ الحفظ…' : 'حفظ'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </Container>
  )
}
