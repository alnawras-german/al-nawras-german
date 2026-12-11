import { Link } from 'react-router-dom'
import Icon from '@/components/ui/Icon'
import { PATHS } from '@/routes/paths'
import { publicImageUrl } from '@/services/storageService'
import { cn } from '@/utils/cn'

/** بطاقة خدمة: صورة إن وُجدت، وإلا مكان محايد واضح. */
export default function ServiceCard({ service, className }) {
  const image = publicImageUrl(service.image_path)

  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-3xl border border-navy-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold-300/70 hover:shadow-float',
        className,
      )}
    >
      <Link to={PATHS.serviceDetails(service.slug)} className="block aspect-[16/10] overflow-hidden bg-sand-100">
        {image ? (
          <img
            src={image}
            alt={service.name}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 bg-linear-to-br from-navy-900 to-navy-800 text-gold-300/80">
            <Icon name="spray" className="size-8" />
            <span className="text-[10px] text-navy-100/45">صورة الخدمة تُضاف من لوحة التحكم</span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold text-navy-900">
          <Link to={PATHS.serviceDetails(service.slug)} className="transition-colors hover:text-gold-700">
            {service.name}
          </Link>
        </h3>
        {service.short_description ? (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-navy-600">{service.short_description}</p>
        ) : null}

        <div className="mt-4 flex items-center justify-between gap-3 pt-2">
          <Link
            to={PATHS.serviceDetails(service.slug)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-800 transition-colors hover:text-gold-700"
          >
            التفاصيل
            <Icon name="arrow" className="size-3.5" />
          </Link>
          <Link
            to={PATHS.requestService}
            className="rounded-full bg-gold-500/12 px-3.5 py-1.5 text-xs font-medium text-gold-700 transition-colors hover:bg-gold-500/20"
          >
            اطلب الخدمة
          </Link>
        </div>
      </div>
    </article>
  )
}
