import { supabase } from '@/lib/supabase'

const READ_ERROR = 'تعذّر تحميل بيانات الموقع.'
const WRITE_ERROR = 'تعذّر حفظ الإعدادات. حاول مرة أخرى.'

/**
 * الإعدادات العامة من العرض المخصص للزوار.
 * العرض يعرض الحقول العلنية فقط، أما الحقول الخاصة فمحجوبة في قاعدة البيانات.
 */
export async function fetchPublicSettings() {
  if (!supabase) return { ok: false, settings: null, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { data, error } = await supabase
    .from('site_settings_public')
    .select('*')
    .eq('id', 1)
    .maybeSingle()

  if (error) {
    console.error('[settings.select.public]', error)
    return { ok: false, settings: null, message: READ_ERROR }
  }
  return { ok: true, settings: data ?? null }
}

/** الإعدادات كاملة، بما فيها الحقول الخاصة — للمدير فقط بحسب سياسة RLS. */
export async function fetchAdminSettings() {
  if (!supabase) return { ok: false, settings: null, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle()

  if (error) {
    console.error('[settings.select.admin]', error)
    return { ok: false, settings: null, message: READ_ERROR }
  }
  return { ok: true, settings: data ?? null }
}

export async function updateSettings(patch) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { error } = await supabase.from('site_settings').update(patch).eq('id', 1)

  if (error) {
    console.error('[settings.update]', error)
    return { ok: false, message: error.code === '23514' ? 'قيمة غير صالحة: تحقّق من الأرقام والبريد.' : WRITE_ERROR }
  }
  return { ok: true }
}
