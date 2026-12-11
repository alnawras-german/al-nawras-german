import { supabase } from '@/lib/supabase'
import { MEDIA_BUCKET, deleteImage, publicImageUrl } from '@/services/storageService'

const READ_ERROR = 'تعذّر تحميل مكتبة الصور.'

/** المجلدات المستخدمة داخل المخزن، بالترتيب الذي يظهر في المكتبة. */
export const MEDIA_FOLDERS = ['brand', 'hero', 'about', 'services', 'articles', 'gallery', 'icons', 'general']

const SETTINGS_KEYS = [
  ['logo_path', 'اللوجو'],
  ['favicon_path', 'أيقونة الموقع'],
  ['hero_image_path', 'صورة الهيرو'],
  ['about_image_path', 'صورة عن الشركة'],
]

async function listFolder(folder) {
  if (!supabase) return []
  const { data, error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .list(folder, { limit: 200, sortBy: { column: 'name', order: 'asc' } })

  if (error) {
    console.error('[media.list]', folder, error)
    return []
  }

  return (data ?? [])
    .filter((item) => item.id) // المجلدات الفرعية تظهر بلا معرّف
    .map((item) => ({
      path: `${folder}/${item.name}`,
      name: item.name,
      folder,
      size: item.metadata?.size ?? 0,
      updatedAt: item.updated_at ?? item.created_at ?? null,
      url: publicImageUrl(`${folder}/${item.name}`),
    }))
}

/** كل الصور في المخزن مع أحجامها وروابطها. */
export async function listMedia() {
  if (!supabase) return { ok: false, files: [], message: 'قاعدة البيانات غير مهيأة بعد.' }

  const groups = await Promise.all(MEDIA_FOLDERS.map((folder) => listFolder(folder)))
  const files = groups.flat().sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''))

  if (files.length === 0) {
    const { error } = await supabase.storage.from(MEDIA_BUCKET).list('', { limit: 1 })
    if (error) {
      console.error('[media.list.root]', error)
      return { ok: false, files: [], message: READ_ERROR }
    }
  }

  return { ok: true, files }
}

/** أين تُستخدم كل صورة: خدمات، مقالات، إعدادات الموقع. */
export async function fetchMediaUsage() {
  if (!supabase) return { ok: false, usage: {} }

  const [services, articles, settings] = await Promise.all([
    supabase.from('services').select('id, name, image_path'),
    supabase.from('articles').select('id, title, cover_image_path'),
    supabase.from('site_settings').select('logo_path, favicon_path, hero_image_path, about_image_path').eq('id', 1).maybeSingle(),
  ])

  if (services.error) console.error('[media.usage.services]', services.error)
  if (articles.error) console.error('[media.usage.articles]', articles.error)
  if (settings.error) console.error('[media.usage.settings]', settings.error)

  const usage = {}
  const add = (path, label, href) => {
    const value = String(path ?? '').trim()
    if (!value) return
    usage[value] = [...(usage[value] ?? []), { label, href }]
  }

  for (const service of services.data ?? []) {
    add(service.image_path, `خدمة: ${service.name}`, '/admin/services')
  }
  for (const article of articles.data ?? []) {
    add(article.cover_image_path, `مقال: ${article.title}`, '/admin/articles')
  }
  for (const [key, label] of SETTINGS_KEYS) {
    add(settings.data?.[key], `إعدادات: ${label}`, '/admin/settings')
  }

  return { ok: true, usage }
}

export async function removeMedia(path) {
  return deleteImage(path)
}
