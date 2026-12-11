import { cn } from '@/utils/cn'

const CONTROL =
  'w-full rounded-xl border border-navy-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none transition-colors placeholder:text-navy-400 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/25'

/** حقل نموذج موحّد: تسمية، تحكم، خطأ، وتلميح. */
export default function FormField({ id, label, error, hint, required = false, className, children }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label ? (
        <label htmlFor={id} className="text-sm font-medium text-navy-900">
          {label}
          {required ? <span className="text-gold-600"> *</span> : null}
        </label>
      ) : null}
      {children}
      {hint && !error ? <p className="text-[11px] text-navy-500">{hint}</p> : null}
      {error ? <p className="text-[11px] text-red-600">{error}</p> : null}
    </div>
  )
}

export { CONTROL as FORM_CONTROL_CLASS }
