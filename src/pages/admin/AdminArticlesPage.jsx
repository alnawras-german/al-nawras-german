import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Container from '@/components/ui/Container'
import Icon from '@/components/ui/Icon'
import { useAuth } from '@/hooks/useAuth'
import { PATHS } from '@/routes/paths'
import { formatDate } from '@/utils/format'
import {
  createCategory,
  deleteArticle,
  deleteCategory,
  fetchAllArticles,
  fetchAllCategories,
  updateArticle,
  updateCategory,
} from '@/services/articlesService'

const EMPTY_CATEGORY = { name: '', slug: '', display_order: 0, is_active: true }

function normalizeSlug(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export default function AdminArticlesPage() {
  const { role } = useAuth()
  const isAdmin = role === 'admin'

  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState('')
  const [refreshToken, setRefreshToken] = useState(0)

  const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY)
  const [categoryError, setCategoryError] = useState('')
  const [savingCategory, setSavingCategory] = useState(false)

  useEffect(() => {
    let active = true
    ;(async () => {
      const [list, cats] = await Promise.all([fetchAllArticles(), fetchAllCategories()])
      if (!active) return
      setLoading(false)
      setArticles(list.articles ?? [])
      setCategories(cats.categories ?? [])
      if (!list.ok) setNotice(list.message ?? 'تعذّر تحميل المقالات.')
    })()
    return () => {
      active = false
    }
  }, [refreshToken])

  const refresh = () => setRefreshToken((value) => value + 1)

  const toggleStatus = async (article) => {
    const nextStatus = article.status === 'published' ? 'draft' : 'published'
    const response = await updateArticle(article.id, { ...article, status: nextStatus })
    if (!response.ok) {
      setNotice(response.message ?? 'تعذّر تغيير حالة المقال.')
      return
    }
    setNotice(nextStatus === 'published' ? 'تم نشر المقال.' : 'تم إرجاع المقال إلى المسودات.')
    refresh()
  }

  const removeArticle = async (article) => {
    const confirmed = window.confirm(`حذف مقال «${article.title}»؟ لا يمكن التراجع.`)
    if (!confirmed) return
    const response = await deleteArticle(article.id)
    if (!response.ok) {
      setNotice(response.message ?? 'تعذّر حذف المقال.')
      return
    }
    setNotice('تم حذف المقال.')
    refresh()
  }

  const submitCategory = async (event) => {
    event.preventDefault()
    if (savingCategory) return
    const name = categoryForm.name.trim()
    const slug = normalizeSlug(categoryForm.slug || categoryForm.name)
    if (name.length < 2) {
      setCategoryError('اسم التصنيف مطلوب.')
      return
    }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
      setCategoryError('المعرّف بحروف إنجليزية صغيرة وأرقام وشُرط.')
      return
    }
    setSavingCategory(true)
    setCategoryError('')
    const response = await createCategory({
      name,
      slug,
      display_order: Number(categoryForm.display_order) || 0,
      is_active: true,
    })
    setSavingCategory(false)
    if (!response.ok) {
      setCategoryError(response.message ?? 'تعذّر حفظ التصنيف.')
      return
    }
    setCategoryForm(EMPTY_CATEGORY)
    setNotice('تمت إضافة التصنيف.')
    refresh()
  }

  const toggleCategory = async (category) => {
    const response = await updateCategory(category.id, { ...category, is_active: !category.is_active })
    if (!response.ok) setNotice(response.message ?? 'تعذّر تحديث التصنيف.')
    else refresh()
  }

  const removeCategory = async (category) => {
    const confirmed = window.confirm(`حذف تصنيف «${category.name}»؟ المقالات المرتبطة به ستبقى بلا تصنيف.`)
    if (!confirmed) return
    const response = await deleteCategory(category.id)
    if (!response.ok) setNotice(response.message ?? 'تعذّر حذف التصنيف.')
    else {
      setNotice('تم حذف التصنيف.')
      refresh()
    }
  }

  return (
    <Container className="py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl text-white sm:text-3xl">إدارة المقالات</h1>
          <p className="mt-2 max-w-xl text-sm text-navy-100/60">
            لا يظهر في الموقع إلا المقال المنشور. المسودات تبقى هنا حتى تنشرها.
          </p>
        </div>
        {isAdmin ? (
          <Link
            to={PATHS.adminArticleNew}
            className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-5 py-2.5 text-sm font-semibold text-navy-950 transition hover:bg-gold-300"
          >
            <Icon name="spark" className="size-4" />
            مقال جديد
          </Link>
        ) : null}
      </div>

      {notice ? (
        <p role="status" className="mt-6 rounded-2xl border border-gold-400/30 bg-gold-400/10 px-4 py-3 text-xs text-gold-200">
          {notice}
        </p>
      ) : null}

      <div className="mt-6 overflow-hidden rounded-3xl border border-white/10">
        <table className="w-full text-start text-sm">
          <thead className="bg-white/5 text-[11px] uppercase tracking-wider text-navy-100/50">
            <tr>
              <th className="px-4 py-3 text-start font-medium">المقال</th>
              <th className="hidden px-4 py-3 text-start font-medium sm:table-cell">التصنيف</th>
              <th className="hidden px-4 py-3 text-start font-medium md:table-cell">النشر</th>
              <th className="px-4 py-3 text-start font-medium">الحالة</th>
              <th className="px-4 py-3 text-start font-medium">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-navy-100/60">
                  جارٍ تحميل المقالات…
                </td>
              </tr>
            ) : articles.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-navy-100/60">
                  لا توجد مقالات بعد.
                </td>
              </tr>
            ) : (
              articles.map((article) => (
                <tr key={article.id} className="align-top">
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{article.title}</p>
                    <p className="mt-1 font-mono text-[11px] text-navy-100/40" dir="ltr">
                      /articles/{article.slug}
                    </p>
                  </td>
                  <td className="hidden px-4 py-3 text-xs text-navy-100/60 sm:table-cell">
                    {categories.find((category) => category.id === article.category_id)?.name ?? '—'}
                  </td>
                  <td className="hidden px-4 py-3 text-xs text-navy-100/60 md:table-cell">
                    {article.published_at ? formatDate(article.published_at) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        article.status === 'published'
                          ? 'rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] text-emerald-300'
                          : 'rounded-full bg-white/5 px-3 py-1 text-[11px] text-navy-100/50'
                      }
                    >
                      {article.status === 'published' ? 'منشور' : 'مسودة'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {isAdmin ? (
                        <>
                          <Link
                            to={PATHS.adminArticleEdit(article.id)}
                            className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-navy-100/80 transition hover:bg-white/10 hover:text-white"
                          >
                            تعديل
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleStatus(article)}
                            className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-navy-100/80 transition hover:bg-white/10 hover:text-white"
                          >
                            {article.status === 'published' ? 'إلغاء النشر' : 'نشر'}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeArticle(article)}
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

      <section className="mt-10 rounded-3xl border border-white/10 p-6">
        <h2 className="text-lg text-white">تصنيفات المقالات</h2>
        <p className="mt-1 text-xs text-navy-100/50">التصنيف المخفي لا يظهر للزوار ولا في تصفية الموقع.</p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <div key={category.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm text-white">{category.name}</p>
                  <p className="mt-1 font-mono text-[11px] text-navy-100/40" dir="ltr">
                    {category.slug}
                  </p>
                </div>
                <span
                  className={
                    category.is_active
                      ? 'rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] text-emerald-300'
                      : 'rounded-full bg-white/5 px-2.5 py-0.5 text-[10px] text-navy-100/50'
                  }
                >
                  {category.is_active ? 'ظاهر' : 'مخفي'}
                </span>
              </div>
              {isAdmin ? (
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleCategory(category)}
                    className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-navy-100/80 transition hover:bg-white/10"
                  >
                    {category.is_active ? 'إخفاء' : 'إظهار'}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeCategory(category)}
                    className="rounded-full border border-rose-400/30 px-3 py-1 text-[11px] text-rose-200 transition hover:bg-rose-500/10"
                  >
                    حذف
                  </button>
                </div>
              ) : null}
            </div>
          ))}
        </div>

        {isAdmin ? (
          <form onSubmit={submitCategory} className="mt-6 grid gap-3 sm:grid-cols-4">
            <input
              value={categoryForm.name}
              onChange={(event) => setCategoryForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="اسم التصنيف"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400/60"
            />
            <input
              dir="ltr"
              value={categoryForm.slug}
              onChange={(event) => setCategoryForm((current) => ({ ...current, slug: event.target.value }))}
              placeholder="category-slug"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400/60"
            />
            <input
              type="number"
              min="0"
              value={categoryForm.display_order}
              onChange={(event) =>
                setCategoryForm((current) => ({ ...current, display_order: event.target.value }))
              }
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400/60"
            />
            <button
              type="submit"
              disabled={savingCategory}
              className="rounded-full bg-gold-400 px-4 py-2 text-xs font-semibold text-navy-950 transition hover:bg-gold-300 disabled:opacity-60"
            >
              {savingCategory ? 'جارٍ الحفظ…' : 'إضافة تصنيف'}
            </button>
            {categoryError ? (
              <p className="text-[11px] text-rose-300 sm:col-span-4">{categoryError}</p>
            ) : null}
          </form>
        ) : null}
      </section>
    </Container>
  )
}
