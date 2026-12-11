import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Container from '@/components/ui/Container'
import Icon from '@/components/ui/Icon'
import ImageUpload from '@/components/ui/ImageUpload'
import { useAuth } from '@/hooks/useAuth'
import { PATHS } from '@/routes/paths'
import { slugify, isValidSlug } from '@/utils/slug'
import {
  createArticle,
  fetchAllCategories,
  fetchArticleById,
  updateArticle,
} from '@/services/articlesService'

const EMPTY = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  category_id: '',
  cover_image_path: '',
  status: 'draft',
  seo_title: '',
  seo_description: '',
}

function validate(form) {
  const errors = {}
  if (form.title.trim().length < 3 || form.title.trim().length > 160) {
    errors.title = 'العنوان بين ٣ و١٦٠ حرفًا.'
  }
  if (!isValidSlug(form.slug)) {
    errors.slug = 'المعرّف بحروف إنجليزية صغيرة وأرقام وشُرط، مثل ant-control.'
  }
  if (form.content.trim().length < 20) errors.content = 'المحتوى قصير جدًا (٢٠ حرفًا على الأقل).'
  if (form.excerpt && form.excerpt.trim().length > 400) errors.excerpt = 'المقتطف حتى ٤٠٠ حرف.'
  if (form.seo_description && form.seo_description.trim().length > 200) {
    errors.seo_description = 'وصف SEO حتى ٢٠٠ حرف.'
  }
  if (form.seo_title && form.seo_title.trim().length > 160) errors.seo_title = 'عنوان SEO حتى ١٦٠ حرفًا.'
  return errors
}

const inputClass =
  'w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400/60'

export default function AdminArticleEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { role } = useAuth()
  const isAdmin = role === 'admin'
  const isNew = !id

  const [form, setForm] = useState(EMPTY)
  const [categories, setCategories] = useState([])
  const [errors, setErrors] = useState({})
  const [state, setState] = useState(isNew ? 'ready' : 'loading')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    ;(async () => {
      const cats = await fetchAllCategories()
      if (active) setCategories(cats.categories ?? [])

      if (isNew) return
      const result = await fetchArticleById(id)
      if (!active) return
      if (!result.ok || !result.article) {
        setState('error')
        setMessage(result.message ?? 'المقال غير موجود.')
        return
      }
      const article = result.article
      setForm({
        title: article.title ?? '',
        slug: article.slug ?? '',
        excerpt: article.excerpt ?? '',
        content: article.content ?? '',
        category_id: article.category_id ?? '',
        cover_image_path: article.cover_image_path ?? '',
        status: article.status ?? 'draft',
        seo_title: article.seo_title ?? '',
        seo_description: article.seo_description ?? '',
      })
      setState('ready')
    })()
    return () => {
      active = false
    }
  }, [id, isNew])

  const setField = (field) => (event) => {
    const value = event.target.value
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  const handleSave = async (status) => {
    if (saving) return
    const next = { ...form, status }
    const found = validate(next)
    setErrors(found)
    if (Object.keys(found).length) return

    setSaving(true)
    setMessage('')
    const payload = {
      ...next,
      title: next.title.trim(),
      slug: next.slug.trim(),
      excerpt: next.excerpt.trim(),
      content: next.content,
      seo_title: next.seo_title.trim(),
      seo_description: next.seo_description.trim(),
      category_id: next.category_id || null,
    }

    const response = isNew ? await createArticle(payload) : await updateArticle(id, payload)
    setSaving(false)

    if (!response.ok) {
      setMessage(response.message ?? 'تعذّر حفظ المقال.')
      return
    }
    if (isNew && response.id) navigate(PATHS.adminArticleEdit(response.id), { replace: true })
    else {
      setForm((current) => ({ ...current, status }))
      setMessage(status === 'published' ? 'تم النشر.' : 'تم الحفظ كمسودة.')
    }
  }

  if (state === 'loading') {
    return (
      <Container className="py-10">
        <p className="text-sm text-navy-100/60">جارٍ تحميل المقال…</p>
      </Container>
    )
  }

  if (state === 'error') {
    return (
      <Container className="py-10">
        <p className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {message}
        </p>
        <Link to={PATHS.adminArticles} className="mt-4 inline-block text-xs text-gold-300 hover:text-gold-200">
          العودة إلى المقالات
        </Link>
      </Container>
    )
  }

  if (!isAdmin) {
    return (
      <Container className="py-10">
        <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-navy-100/70">
          تحرير المقالات متاح للمدير فقط.
        </p>
      </Container>
    )
  }

  return (
    <Container className="py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to={PATHS.adminArticles}
            className="inline-flex items-center gap-1.5 text-xs text-navy-100/60 transition hover:text-gold-300"
          >
            <Icon name="arrow" className="size-3.5 rotate-180" />
            كل المقالات
          </Link>
          <h1 className="mt-2 text-2xl text-white sm:text-3xl">{isNew ? 'مقال جديد' : 'تعديل المقال'}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSave('draft')}
            disabled={saving}
            className="rounded-full border border-white/15 px-4 py-2 text-xs text-navy-100/80 transition hover:bg-white/10 disabled:opacity-60"
          >
            حفظ كمسودة
          </button>
          <button
            type="button"
            onClick={() => handleSave('published')}
            disabled={saving}
            className="rounded-full bg-gold-400 px-5 py-2 text-xs font-semibold text-navy-950 transition hover:bg-gold-300 disabled:opacity-60"
          >
            {saving ? 'جارٍ الحفظ…' : form.status === 'published' ? 'حفظ ونشر' : 'نشر'}
          </button>
        </div>
      </div>

      {message ? (
        <p role="status" className="mt-5 rounded-2xl border border-gold-400/30 bg-gold-400/10 px-4 py-3 text-xs text-gold-200">
          {message}
        </p>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <label className="grid gap-1.5 text-xs text-navy-100/70">
            العنوان
            <input value={form.title} onChange={setField('title')} className={inputClass} />
            {errors.title ? <span className="text-[11px] text-rose-300">{errors.title}</span> : null}
          </label>

          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <label className="grid gap-1.5 text-xs text-navy-100/70">
              المعرّف (بالإنجليزية)
              <input dir="ltr" value={form.slug} onChange={setField('slug')} className={inputClass} placeholder="ant-control" />
              {errors.slug ? <span className="text-[11px] text-rose-300">{errors.slug}</span> : null}
            </label>
            <button
              type="button"
              onClick={() => setForm((current) => ({ ...current, slug: slugify(current.title) }))}
              className="h-10 self-end rounded-full border border-white/15 px-4 text-[11px] text-navy-100/70 transition hover:bg-white/10"
            >
              توليد من العنوان
            </button>
          </div>

          <label className="grid gap-1.5 text-xs text-navy-100/70">
            المقتطف (يظهر في القوائم)
            <textarea rows={3} value={form.excerpt} onChange={setField('excerpt')} className={inputClass} />
            {errors.excerpt ? <span className="text-[11px] text-rose-300">{errors.excerpt}</span> : null}
          </label>

          <label className="grid gap-1.5 text-xs text-navy-100/70">
            المحتوى
            <textarea rows={16} value={form.content} onChange={setField('content')} className={inputClass} />
            <span className="text-[11px] text-navy-100/40">
              سطر فارغ بين الفقرات. ابدأ السطر بـ ## لعنوان فرعي، وبـ - لقائمة، وبـ &gt; لاقتباس.
            </span>
            {errors.content ? <span className="text-[11px] text-rose-300">{errors.content}</span> : null}
          </label>
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs text-navy-100/60">الحالة</p>
            <p className="mt-1 text-sm text-white">
              {form.status === 'published' ? 'منشور' : 'مسودة'}
            </p>
            <Link
              to={PATHS.articleDetails(form.slug)}
              className="mt-2 inline-block text-[11px] text-gold-300 hover:text-gold-200"
            >
              عرض في الموقع (بعد النشر)
            </Link>
          </div>

          <label className="grid gap-1.5 text-xs text-navy-100/70">
            التصنيف
            <select value={form.category_id} onChange={setField('category_id')} className={inputClass}>
              <option value="">بلا تصنيف</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id} className="bg-navy-900">
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <ImageUpload
            tone="dark"
            label="الصورة البارزة"
            folder="articles"
            value={form.cover_image_path}
            onChange={(path) => setForm((current) => ({ ...current, cover_image_path: path }))}
          />

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="mb-3 text-xs text-navy-100/60">SEO</p>
            <label className="grid gap-1.5 text-xs text-navy-100/70">
              عنوان البحث
              <input value={form.seo_title} onChange={setField('seo_title')} className={inputClass} />
              {errors.seo_title ? <span className="text-[11px] text-rose-300">{errors.seo_title}</span> : null}
            </label>
            <label className="mt-3 grid gap-1.5 text-xs text-navy-100/70">
              وصف البحث
              <textarea rows={3} value={form.seo_description} onChange={setField('seo_description')} className={inputClass} />
              {errors.seo_description ? (
                <span className="text-[11px] text-rose-300">{errors.seo_description}</span>
              ) : null}
            </label>
          </div>
        </aside>
      </div>
    </Container>
  )
}
