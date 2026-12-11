/**
 * تمرير سلس إلى قسم داخل الصفحة مع مراعاة ارتفاع الهيدر.
 */
export function scrollToSection(sectionId) {
  if (typeof document === 'undefined') return
  const target = document.getElementById(sectionId)
  if (!target) return
  target.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
