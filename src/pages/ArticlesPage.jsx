import { useEffect, useState } from 'react'
import Container from '@/components/ui/Container'
import PageHeader from '@/components/ui/PageHeader'
import ArticleCard from '@/components/ui/ArticleCard'
import LoadingBlock from '@/components/ui/LoadingBlock'
import EmptyState from '@/components/ui/EmptyState'
import { PATHS } from '@/routes/paths'
import { useSeo } from '@/lib/seo'
import { fetchActiveCategories, fetchPublishedArticles } from '@/services/articlesService'
import { cn } from '@/utils/cn'

export default function ArticlesPage() {
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [activeCategory, setActiveCategory] = useState('all')
  const [status, setStatus] = useState('loading')

  useSeo({
    title: 'مركز المعرفة',
    description: 'مقالات عن الوقاية من الحشرات والقوارض وطرق التعامل معها.',
    path: PATHS.articles,
  })

  useEffect(() => {
    let active = true
    ;(async () => {
      const [list, cats] = await Promise.all([
        fetchPublishedArticles({ limit: 60 }),
        fetchActiveCategories(),
      ])
      if (!active) return
      setArticles(list.articles ?? [])
      setCategories(cats.categories ?? [])
      setStatus(list.ok ? 'ready' : 'error')
    })()
    return () => {
      active = false
    }
  }, [])

  const visible =
    activeCategory === 'all'
      ? articles
      : articles.filter((article) => article.category_id === activeCategory)

  return (
    <>
      <PageHeader
        title="مركز المعرفة"
        description="معلومات عملية تساعدك على فهم الإصابة والوقاية منها."
        breadcrumb={[{ label: 'المقالات' }]}
      />

      <section className="bg-sand-50 py-14 sm:py-18">
        <Container>
          {categories.length ? (
            <div className="mb-8 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={cn(
                  'rounded-full border px-4 py-1.5 text-xs transition-colors',
                  activeCategory === 'all'
                    ? 'border-gold-400 bg-gold-500/15 text-navy-900'
                    : 'border-navy-200 bg-white text-navy-700 hover:border-gold-300',
                )}
              >
                كل المقالات
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategory(category.id)}
                  className={cn(
                    'rounded-full border px-4 py-1.5 text-xs transition-colors',
                    activeCategory === category.id
                      ? 'border-gold-400 bg-gold-500/15 text-navy-900'
                      : 'border-navy-200 bg-white text-navy-700 hover:border-gold-300',
                  )}
                >
                  {category.name}
                </button>
              ))}
            </div>
          ) : null}

          {status === 'loading' ? <LoadingBlock rows={3} /> : null}
          {status === 'error' ? (
            <EmptyState title="تعذّر تحميل المقالات" description="حدّث الصفحة للمحاولة مرة أخرى." />
          ) : null}
          {status === 'ready' && visible.length === 0 ? (
            <EmptyState
              icon="clipboard"
              title="لا توجد مقالات منشورة بعد"
              description="تُنشر المقالات من لوحة التحكم، ولا يظهر هنا إلا ما نُشر فعلًا."
            />
          ) : null}
          {visible.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          ) : null}
        </Container>
      </section>
    </>
  )
}
