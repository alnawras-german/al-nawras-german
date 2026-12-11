import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Container from '@/components/ui/Container'
import PageHeader from '@/components/ui/PageHeader'
import Prose from '@/components/ui/Prose'
import Button from '@/components/ui/Button'
import LoadingBlock from '@/components/ui/LoadingBlock'
import EmptyState from '@/components/ui/EmptyState'
import ArticleCard from '@/components/ui/ArticleCard'
import { PATHS } from '@/routes/paths'
import { useSeo } from '@/lib/seo'
import { fetchArticleBySlug, fetchRelatedArticles } from '@/services/articlesService'
import { publicImageUrl } from '@/services/storageService'
import { formatDate } from '@/utils/format'

export default function ArticleDetailsPage() {
  const { slug } = useParams()
  const [article, setArticle] = useState(null)
  const [related, setRelated] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let active = true
    ;(async () => {
      setStatus('loading')
      const result = await fetchArticleBySlug(slug)
      if (!active) return
      if (!result.ok) {
        setStatus('error')
        return
      }
      if (!result.article) {
        setStatus('missing')
        return
      }
      setArticle(result.article)
      setStatus('ready')
      const others = await fetchRelatedArticles(result.article, 3)
      if (active) setRelated(others.articles ?? [])
    })()
    return () => {
      active = false
    }
  }, [slug])

  useSeo({
    title: article?.seo_title || article?.title || 'مقال',
    description: article?.seo_description || article?.excerpt || '',
    path: PATHS.articleDetails(slug),
    type: 'article',
    image: article?.cover_image_path ? publicImageUrl(article.cover_image_path) : '',
    publishedTime: article?.published_at || '',
  })

  if (status === 'loading') {
    return (
      <section className="bg-sand-50 pb-16 pt-32">
        <Container>
          <LoadingBlock rows={4} />
        </Container>
      </section>
    )
  }

  if (status === 'missing' || status === 'error') {
    return (
      <>
        <PageHeader
          title="المقال غير متاح"
          breadcrumb={[{ label: 'المقالات', to: PATHS.articles }, { label: 'غير متاح' }]}
        />
        <section className="bg-sand-50 py-16">
          <Container>
            <EmptyState
              title={status === 'missing' ? 'هذا المقال غير منشور أو غير موجود' : 'تعذّر تحميل المقال'}
              description="قد يكون الرابط قديمًا. تستطيع تصفح كل المقالات المنشورة."
              action={
                <Link to={PATHS.articles} className="mt-2">
                  <Button variant="outline" size="md">
                    كل المقالات
                  </Button>
                </Link>
              }
            />
          </Container>
        </section>
      </>
    )
  }

  const cover = publicImageUrl(article.cover_image_path)
  const category = article.article_categories

  return (
    <>
      <PageHeader
        title={article.title}
        description={article.excerpt || ''}
        breadcrumb={[{ label: 'المقالات', to: PATHS.articles }, { label: article.title }]}
      />

      <article className="bg-white py-14 sm:py-18">
        <Container className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3 text-xs text-navy-500">
            {category?.name ? (
              <span className="rounded-full bg-navy-900/5 px-2.5 py-1 font-medium text-navy-700">{category.name}</span>
            ) : null}
            <time dateTime={article.published_at ?? ''}>{formatDate(article.published_at)}</time>
          </div>

          {cover ? (
            <img
              src={cover}
              alt={article.title}
              className="mt-6 aspect-[16/9] w-full rounded-3xl object-cover"
            />
          ) : null}

          <div className="mt-8">
            <Prose text={article.content} />
          </div>

          <div className="mt-10 rounded-3xl border border-navy-100 bg-sand-50 p-6">
            <h2 className="text-base font-bold text-navy-900">هل تحتاج زيارة للمعاينة؟</h2>
            <p className="mt-2 text-sm text-navy-600">أرسل طلبك وسنتواصل معك لتحديد الموعد.</p>
            <Link to={PATHS.requestService} className="mt-4 inline-block">
              <Button size="md">اطلب خدمة</Button>
            </Link>
          </div>
        </Container>
      </article>

      {related.length ? (
        <section className="bg-sand-50 py-14">
          <Container>
            <h2 className="text-lg font-bold text-navy-900">مقالات أخرى</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ArticleCard key={item.id} article={item} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}
    </>
  )
}
