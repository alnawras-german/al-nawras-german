/** أدوات بناء روابط الاتصال — كل رقم في قناته الصحيحة فقط. */

/** يحوّل رقمًا محليًا مصريًا إلى صيغة دولية بدون علامة +. */
export function toInternational(localNumber) {
  const digits = String(localNumber ?? '').replace(/[^\d]/g, '')
  if (!digits) return ''
  if (digits.startsWith('00')) return digits.slice(2)
  if (digits.startsWith('20')) return digits
  if (digits.startsWith('0')) return `20${digits.slice(1)}`
  return digits
}

/** رابط اتصال هاتفي — للرقم المخصص للمكالمات فقط. */
export function telHref(number) {
  const intl = toInternational(number)
  return intl ? `tel:+${intl}` : ''
}

/** رابط واتساب — للرقم المخصص للواتساب فقط. */
export function whatsappHref(number, message) {
  const intl = toInternational(number)
  if (!intl) return ''
  const base = `https://wa.me/${intl}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

/** عرض الرقم بشكل مقروء مع اتجاه صحيح. */
export function displayNumber(number) {
  return String(number ?? '').trim()
}
