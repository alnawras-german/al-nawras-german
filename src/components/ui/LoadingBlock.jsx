import { cn } from '@/utils/cn'

/** هيكل تحميل بسيط يحافظ على ارتفاع الصفحة أثناء انتظار البيانات. */
export default function LoadingBlock({ rows = 3, className }) {
  return (
    <div className={cn('space-y-3', className)} role="status" aria-label="جارٍ التحميل">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="h-16 animate-pulse rounded-2xl bg-navy-100/60" />
      ))}
    </div>
  )
}
