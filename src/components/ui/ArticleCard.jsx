import { Link } from 'react-router-dom'
import Icon from '@/components/ui/Icon'
import { PATHS } from '@/routes/paths'
import { publicImageUrl } from '@/services/storageService'
import { formatDate } from '@/utils/format'
import { cn } from '@/utils/cn'

/** بطاقة مقال: صورة، تصنيف، تاريخ، عنوان ومقتطف. */
export default function ArticleCard({ article, className }) {
  const image = publicImageUrl(article.cover_image_path)
  const category = article.article_categories

  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-3xl border border-navy-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold-300/70 hover:shadow-float',
        className,
      )}
    >
      <Link to={PATHS.articleDetails(article.slug)} className="block aspect-[16/9] overflow-hidden bg-sand-100">
        {image ? (
          <img
            src={image}
            alt={article.title}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-linear-to-br from-sand-200 to-sand-100 text-navy-300">
            <Icon name="clipboard" className="size-8" />
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-navy-500">
          {category?.name ? (
            <span className="rounded-full bg-navy-900/5 px-2.5 py-1 font-medium text-navy-700">{category.name}</span>
          ) : null}
          <span>{formatDate(article.published_at)}</span>
        </div>

        <h3 className="mt-3 text-base font-bold leading-snug text-navy-900">
          <Link to={PATHS.articleDetails(article.slug)} className="transition-colors hover:text-gold-700">
            {article.title}
          </Link>
        </h3>
        {article.excerpt ? (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-navy-600">{article.excerpt}</p>
        ) : null}

        <Link
          to={PATHS.articleDetails(article.slug)}
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-navy-800 transition-colors hover:text-gold-700"
        >
          اقرأ المقال
          <Icon name="arrow" className="size-3.5" />
        </Link>
      </div>
    </article>
  )
}
