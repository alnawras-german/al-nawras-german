import { supabase } from '@/lib/supabase'

const LIST_ERROR = 'تعذّر تحميل مناطق التغطية.'
const WRITE_ERROR = 'تعذّر حفظ منطقة التغطية.'

/** مناطق التغطية المفعّلة — يقرأها الزائر. */
export async function fetchActiveCoverage() {
  if (!supabase) return { ok: false, areas: [], message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { data, error } = await supabase
    .from('coverage_areas')
    .select('id, governorate, city, note, display_order')
    .eq('is_active', true)
    .order('display_order', { ascending: true })
    .order('governorate', { ascending: true })

  if (error) {
    console.error('[coverage.select.public]', error)
    return { ok: false, areas: [], message: LIST_ERROR }
  }
  return { ok: true, areas: data ?? [] }
}

/** كل المناطق بما فيها المعطّلة — للإدارة. */
export async function fetchAllCoverage() {
  if (!supabase) return { ok: false, areas: [], message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { data, error } = await supabase
    .from('coverage_areas')
    .select('id, governorate, city, note, is_active, display_order, updated_at')
    .order('display_order', { ascending: true })
    .order('governorate', { ascending: true })

  if (error) {
    console.error('[coverage.select.admin]', error)
    return { ok: false, areas: [], message: LIST_ERROR }
  }
  return { ok: true, areas: data ?? [] }
}

export async function createCoverage(payload) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { error } = await supabase.from('coverage_areas').insert({
    governorate: payload.governorate,
    city: payload.city || null,
    note: payload.note || null,
    display_order: payload.display_order ?? 0,
    is_active: payload.is_active ?? true,
  })

  if (error) {
    console.error('[coverage.insert]', error)
    return { ok: false, message: error.code === '23505' ? 'هذه المنطقة مضافة بالفعل.' : WRITE_ERROR }
  }
  return { ok: true }
}

export async function updateCoverage(id, payload) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { error } = await supabase
    .from('coverage_areas')
    .update({
      governorate: payload.governorate,
      city: payload.city || null,
      note: payload.note || null,
      display_order: payload.display_order ?? 0,
      is_active: payload.is_active ?? true,
    })
    .eq('id', id)

  if (error) {
    console.error('[coverage.update]', error)
    return { ok: false, message: error.code === '23505' ? 'هذه المنطقة مضافة بالفعل.' : WRITE_ERROR }
  }
  return { ok: true }
}

export async function deleteCoverage(id) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { error } = await supabase.from('coverage_areas').delete().eq('id', id)

  if (error) {
    console.error('[coverage.delete]', error)
    return { ok: false, message: 'تعذّر حذف المنطقة.' }
  }
  return { ok: true }
}
