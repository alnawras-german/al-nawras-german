import { supabase } from '@/lib/supabase'

export const MEDIA_BUCKET = 'site-media'
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const ALLOWED_IMAGE_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/x-icon',
  'image/vnd.microsoft.icon',
]

const TYPE_ERROR = 'صيغة الصورة غير مدعومة. المسموح: PNG أو JPG أو WebP أو ICO.'
const SIZE_ERROR = 'حجم الصورة أكبر من ٥ ميجابايت.'
const UPLOAD_ERROR = 'تعذّر رفع الصورة. حاول مرة أخرى.'

const EXTENSIONS = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/x-icon': 'ico',
  'image/vnd.microsoft.icon': 'ico',
}

/** هل الملف صورة مقبولة؟ تُستخدم للتحقق قبل الرفع وبعده. */
export function validateImage(file) {
  if (!file) return { ok: false, message: 'اختر صورة أولًا.' }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return { ok: false, message: TYPE_ERROR }
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, message: SIZE_ERROR }
  return { ok: true }
}

/** الرابط العام لصورة مخزّنة، أو المسار كما هو إذا كان رابطًا خارجيًا. */
export function publicImageUrl(path) {
  const value = String(path ?? '').trim()
  if (!value) return ''
  if (/^https?:\/\//i.test(value)) return value
  if (!supabase) return ''
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(value).data?.publicUrl ?? ''
}

/** رفع صورة إلى مجلد محدد داخل المخزن. يعيد مسار الملف لا الرابط الكامل. */
export async function uploadImage(file, folder = 'general') {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const check = validateImage(file)
  if (!check.ok) return check

  const extension = EXTENSIONS[file.type] ?? 'png'
  const random = Math.random().toString(36).slice(2, 8)
  const path = `${folder}/${Date.now()}-${random}.${extension}`

  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: '31536000',
    upsert: false,
    contentType: file.type,
  })

  if (error) {
    console.error('[storage.upload]', error)
    return { ok: false, message: UPLOAD_ERROR }
  }
  return { ok: true, path, url: publicImageUrl(path) }
}

/** حذف صورة من المخزن. لا يوقف العمل إذا كانت محذوفة أصلًا. */
export async function deleteImage(path) {
  const value = String(path ?? '').trim()
  if (!supabase || !value || /^https?:\/\//i.test(value)) return { ok: true }

  const { error } = await supabase.storage.from(MEDIA_BUCKET).remove([value])
  if (error) {
    console.error('[storage.remove]', error)
    return { ok: false, message: 'تعذّر حذف الصورة القديمة.' }
  }
  return { ok: true }
}
