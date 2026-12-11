import { cn } from '@/utils/cn'

/**
 * عنوان قسم موحّد: كلمة تمهيدية ذهبية + عنوان + وصف اختياري.
 */
export default function SectionHeading({ eyebrow, title, description, align = 'center', tone = 'dark', className }) {
  const isCenter = align === 'center'

  return (
    <div
      className={cn(
        'flex flex-col gap-4',
        isCenter ? 'items-center text-center' : 'items-start text-start',
        className,
      )}
    >
      {eyebrow ? (
        <span
          className={cn(
            'inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em]',
            tone === 'light' ? 'text-gold-300' : 'text-gold-600',
          )}
        >
          <span className={cn('h-px w-8', tone === 'light' ? 'bg-gold-300/70' : 'bg-gold-500/60')} />
          {eyebrow}
        </span>
      ) : null}

      <h2
        className={cn(
          'max-w-2xl text-2xl leading-snug sm:text-3xl lg:text-[2.35rem]',
          tone === 'light' ? 'text-white' : 'text-navy-900',
        )}
      >
        {title}
      </h2>

      {description ? (
        <p
          className={cn(
            'max-w-2xl text-sm leading-relaxed sm:text-base',
            tone === 'light' ? 'text-navy-100/80' : 'text-navy-700/80',
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  )
}
