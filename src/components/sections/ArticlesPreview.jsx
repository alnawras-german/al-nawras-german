import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Container from '@/components/ui/Container'
import SectionHeading from '@/components/ui/SectionHeading'
import ArticleCard from '@/components/ui/ArticleCard'
import LoadingBlock from '@/components/ui/LoadingBlock'
import EmptyState from '@/components/ui/EmptyState'
import Icon from '@/components/ui/Icon'
import { PATHS, SECTION_IDS } from '@/routes/paths'
import { fetchPublishedArticles } from '@/services/articlesService'

/** أحدث المقالات في الصفحة الرئيسية. */
export default function ArticlesPreview() {
  const [articles, setArticles] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let active = true
    ;(async () => {
      const result = await fetchPublishedArticles({ limit: 3 })
      if (!active) return
      setArticles(result.articles ?? [])
      setStatus(result.ok ? 'ready' : 'error')
    })()
    return () => {
      active = false
    }
  }, [])

  return (
    <section id={SECTION_IDS.articles} className="bg-sand-50 py-16 sm:py-20">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            align="start"
            eyebrow="مركز المعرفة"
            title="مقالات تساعدك على فهم الإصابة"
            description="معلومات عملية عن الوقاية والتعامل مع الحشرات والقوارض."
          />
          <Link
            to={PATHS.articles}
            className="inline-flex items-center gap-2 text-sm font-semibold text-navy-800 transition-colors hover:text-gold-700"
          >
            كل المقالات
            <Icon name="arrow" className="size-4" />
          </Link>
        </div>

        <div className="mt-10">
          {status === 'loading' ? <LoadingBlock rows={2} /> : null}
          {status === 'ready' && articles.length === 0 ? (
            <EmptyState
              icon="clipboard"
              title="لا توجد مقالات منشورة بعد"
              description="تُنشر المقالات من لوحة التحكم، ولا يظهر هنا إلا المنشور فعلًا."
            />
          ) : null}
          {articles.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  )
}
