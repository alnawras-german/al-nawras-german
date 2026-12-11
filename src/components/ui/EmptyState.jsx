import Icon from '@/components/ui/Icon'
import { cn } from '@/utils/cn'

/** حالة فراغ صريحة — تقول الحقيقة بدل أن تخترع محتوى. */
export default function EmptyState({ icon = 'layers', title, description, action, className, tone = 'dark' }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 rounded-3xl border border-dashed px-6 py-12 text-center',
        tone === 'light' ? 'border-white/15 bg-white/5' : 'border-navy-200 bg-white/60',
        className,
      )}
    >
      <span
        className={cn(
          'grid size-12 place-items-center rounded-2xl border',
          tone === 'light' ? 'border-white/15 text-gold-300' : 'border-navy-200 text-navy-400',
        )}
      >
        <Icon name={icon} className="size-5" />
      </span>
      <p className={cn('text-sm font-semibold', tone === 'light' ? 'text-white' : 'text-navy-900')}>
        {title}
      </p>
      {description ? (
        <p className={cn('max-w-md text-xs leading-relaxed', tone === 'light' ? 'text-navy-100/60' : 'text-navy-600')}>
          {description}
        </p>
      ) : null}
      {action}
    </div>
  )
}
