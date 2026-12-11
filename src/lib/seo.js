import { useEffect } from 'react'

const CONFIGURED_URL = (import.meta.env.VITE_SITE_URL ?? '').replace(/\/+$/, '')
const DEFAULT_TITLE = 'شركة النورس الألمانية لإبادة الحشرات والقوارض'
const DEFAULT_DESCRIPTION =
  'إبادة الحشرات والقوارض داخل المنازل والمنشآت: معاينة، تنفيذ، ومتابعة. اطلب خدمة من موقع الشركة.'

function setMeta(attribute, key, content) {
  if (!content) return
  let tag = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attribute, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function removeMeta(attribute, key) {
  const tag = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (tag) tag.remove()
}

function setCanonical(url) {
  let link = document.head.querySelector('link[rel="canonical"]')
  if (!url) {
    if (link) link.remove()
    return
  }
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', url)
}

/**
 * بيانات الصفحة لعناوين البحث والمشاركة.
 * تعمل على مستوى المستند لأن التطبيق صفحة واحدة.
 */
export function useSeo({
  title,
  description,
  path = '',
  image = '',
  type = 'website',
  publishedTime = '',
  noindex = false,
} = {}) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${DEFAULT_TITLE}` : DEFAULT_TITLE
    const desc = description || DEFAULT_DESCRIPTION
    // الرابط المطلق يُبنى من النطاق المضبوط، أو من نطاق الصفحة الحالية إن لم يُضبط بعد.
    const base = CONFIGURED_URL || (typeof window !== 'undefined' ? window.location.origin : '')
    const url = base ? `${base}${path}` : ''

    document.title = fullTitle
    setMeta('name', 'description', desc)
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', desc)
    setMeta('property', 'og:type', type)
    setMeta('property', 'og:site_name', DEFAULT_TITLE)
    setMeta('name', 'twitter:card', image ? 'summary_large_image' : 'summary')
    setMeta('name', 'twitter:title', fullTitle)
    setMeta('name', 'twitter:description', desc)
    if (image) {
      setMeta('property', 'og:image', image)
      setMeta('name', 'twitter:image', image)
    }
    if (publishedTime) setMeta('property', 'article:published_time', publishedTime)
    if (url) {
      setMeta('property', 'og:url', url)
      setCanonical(url)
    }
    if (noindex) setMeta('name', 'robots', 'noindex, nofollow')
    else removeMeta('name', 'robots')
  }, [title, description, path, image, type, publishedTime, noindex])
}
