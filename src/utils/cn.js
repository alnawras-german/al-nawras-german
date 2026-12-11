/**
 * دمج أسماء الكلاسات مع تجاهل القيم الفارغة.
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}
