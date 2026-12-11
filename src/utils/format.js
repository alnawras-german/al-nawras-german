/** تنسيق التاريخ والوقت بالعربية. */
const dateTimeFormatter = new Intl.DateTimeFormat('ar-EG', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const dateFormatter = new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium' })

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return dateTimeFormatter.format(date)
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return dateFormatter.format(date)
}

/** رقم مختصر يسهل على العميل ذكره عند المتابعة. */
export function shortReference(id) {
  if (typeof id !== 'string' || id.length < 8) return '—'
  return id.slice(0, 8).toUpperCase()
}
