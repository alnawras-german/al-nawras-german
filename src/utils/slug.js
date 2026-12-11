/** أدوات المعرّفات اللاتينية المستخدمة في الروابط. */

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

/** يحوّل نصًا إلى معرّف لاتيني صالح للرابط. */
export function slugify(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90)
}

export function isValidSlug(value) {
  const slug = String(value ?? '')
  return slug.length >= 2 && slug.length <= 90 && SLUG_PATTERN.test(slug)
}
