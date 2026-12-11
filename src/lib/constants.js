/** حالات طلب الخدمة كما هي في قاعدة البيانات. */
export const REQUEST_STATUSES = [
  { value: 'new', label: 'جديد', className: 'border-gold-400/45 bg-gold-400/10 text-gold-200' },
  { value: 'in_progress', label: 'قيد التنفيذ', className: 'border-sky-400/45 bg-sky-400/10 text-sky-200' },
  { value: 'completed', label: 'مكتمل', className: 'border-emerald-400/45 bg-emerald-400/10 text-emerald-200' },
  { value: 'cancelled', label: 'ملغي', className: 'border-red-400/45 bg-red-400/10 text-red-200' },
]

export const STATUS_LABELS = REQUEST_STATUSES.reduce((all, status) => {
  all[status.value] = status.label
  return all
}, {})

export const STATUS_STYLES = REQUEST_STATUSES.reduce((all, status) => {
  all[status.value] = status.className
  return all
}, {})

export const REQUESTS_PAGE_SIZE = 10

export const DATE_FILTERS = [
  { value: 'all', label: 'كل التواريخ' },
  { value: 'today', label: 'اليوم' },
  { value: '7', label: 'آخر ٧ أيام' },
  { value: '30', label: 'آخر ٣٠ يومًا' },
]
