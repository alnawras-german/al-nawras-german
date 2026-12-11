import { supabase } from '@/lib/supabase'

const GENERIC_ERROR = 'تعذّر تحميل الخدمات. حاول تحديث الصفحة.'

/**
 * الخدمات المفعّلة فقط — نفس ما تسمح به سياسة القراءة العامة في قاعدة البيانات.
 * @returns {Promise<{ok: boolean, services?: Array, message?: string}>}
 */
export async function fetchActiveServices() {
  if (!supabase) {
    return { ok: false, services: [], message: 'قاعدة البيانات غير مهيأة بعد.' }
  }

  try {
    const { data, error } = await supabase
      .from('services')
      .select('id, name, slug, short_description, description, full_description, image_path, icon, display_order, benefits, faq')
      .eq('is_active', true)
      .order('display_order', { ascending: true })
      .order('name', { ascending: true })

    if (error) {
      console.error('[services.select]', error)
      return { ok: false, services: [], message: GENERIC_ERROR }
    }

    return { ok: true, services: data ?? [] }
  } catch (error) {
    // انقطاع الشبكة يرمي استثناءً بدل إرجاع خطأ — لا نترك النموذج معلّقًا.
    console.error('[services.select] network', error)
    return { ok: false, services: [], message: GENERIC_ERROR }
  }
}

const WRITE_ERROR = 'تعذّر حفظ الخدمة. تحاول مرة أخرى بعد قليل.'
const LIST_ERROR = 'تعذّر تحميل قائمة الخدمات. حدّث الصفحة وحاول مرة أخرى.'

const ADMIN_COLUMNS =
  'id, name, slug, short_description, description, full_description, image_path, seo_title, seo_description, is_active, display_order, benefits, faq, created_at, updated_at'

/** كل الخدمات بما فيها المعطّلة — مقروءة للمدير فقط بحسب سياسة RLS. */
export async function fetchAllServices() {
  if (!supabase) {
    return { ok: false, services: [], message: 'قاعدة البيانات غير مهيأة بعد.' }
  }

  const { data, error } = await supabase
    .from('services')
    .select(ADMIN_COLUMNS)
    .order('display_order', { ascending: true })
    .order('name', { ascending: true })

  if (error) {
    console.error('[services.select.admin]', error)
    return { ok: false, services: [], message: LIST_ERROR }
  }

  return { ok: true, services: data ?? [] }
}

/** إنشاء خدمة جديدة. لا يعود بالنجاح إلا بعد تأكيد قاعدة البيانات. */
export async function createService(payload) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { error } = await supabase.from('services').insert({
    name: payload.name,
    slug: payload.slug,
    short_description: payload.short_description || null,
    description: payload.description || null,
    full_description: payload.full_description || null,
    image_path: payload.image_path || null,
    seo_title: payload.seo_title || null,
    seo_description: payload.seo_description || null,
    display_order: payload.display_order,
    is_active: payload.is_active,
  })

  if (error) {
    console.error('[services.insert]', error)
    return { ok: false, message: error.code === '23505' ? 'الاسم أو المعرّف مستخدم بالفعل.' : WRITE_ERROR }
  }

  return { ok: true }
}

/** تعديل خدمة قائمة. */
export async function updateService(id, payload) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { error } = await supabase
    .from('services')
    .update({
      name: payload.name,
      slug: payload.slug,
      short_description: payload.short_description || null,
      description: payload.description || null,
      full_description: payload.full_description || null,
      image_path: payload.image_path || null,
      seo_title: payload.seo_title || null,
      seo_description: payload.seo_description || null,
      display_order: payload.display_order,
      is_active: payload.is_active,
    })
    .eq('id', id)

  if (error) {
    console.error('[services.update]', error)
    return { ok: false, message: error.code === '23505' ? 'الاسم أو المعرّف مستخدم بالفعل.' : WRITE_ERROR }
  }

  return { ok: true }
}

/** تفعيل/تعطيل خدمة: الخدمة المعطّلة تختفي من نموذج الطلب العام. */
export async function setServiceActive(id, isActive) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { error } = await supabase.from('services').update({ is_active: isActive }).eq('id', id)

  if (error) {
    console.error('[services.toggle]', error)
    return { ok: false, message: WRITE_ERROR }
  }

  return { ok: true }
}

/** حذف خدمة — للمدير فقط، وقاعدة البيانات ترفضه لغيره. */
export async function deleteService(id) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { error } = await supabase.from('services').delete().eq('id', id)

  if (error) {
    console.error('[services.delete]', error)
    return { ok: false, message: 'تعذّر حذف الخدمة. الطلبات المرتبطة بها تمنع الحذف أحيانًا.' }
  }

  return { ok: true }
}


/** خدمة واحدة بالمعرّف — للصفحة العامة، فلا تُقرأ إلا الخدمات المفعّلة. */
export async function fetchServiceBySlug(slug) {
  if (!supabase) return { ok: false, service: null, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { data, error } = await supabase
    .from('services')
    .select('id, name, slug, short_description, description, full_description, image_path, seo_title, seo_description, display_order, benefits, faq')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle()

  if (error) {
    console.error('[services.select.slug]', error)
    return { ok: false, service: null, message: GENERIC_ERROR }
  }
  return { ok: true, service: data ?? null }
}

/** خدمات أخرى مقترحة أسفل صفحة الخدمة. */
export async function fetchRelatedServices(slug, limit = 3) {
  if (!supabase) return { ok: false, services: [] }

  const { data, error } = await supabase
    .from('services')
    .select('id, name, slug, short_description, image_path')
    .eq('is_active', true)
    .neq('slug', slug)
    .order('display_order', { ascending: true })
    .limit(limit)

  if (error) {
    console.error('[services.select.related]', error)
    return { ok: false, services: [] }
  }
  return { ok: true, services: data ?? [] }
}
