import { supabase } from '@/lib/supabase'

const READ_ERROR = 'تعذّر تحميل المستخدمين.'
const WRITE_ERROR = 'تعذّر تحديث الصلاحية.'

export const ROLE_OPTIONS = [
  { value: 'admin', label: 'مدير' },
  { value: 'staff', label: 'موظف' },
  { value: 'pending', label: 'بدون صلاحية' },
]

/** قائمة الحسابات وأدوارها — للمدير فقط، والحماية الفعلية في RLS. */
export async function listProfiles() {
  if (!supabase) return { ok: false, profiles: [], message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, created_at, updated_at')
    .order('created_at', { ascending: true })

  if (error) {
    console.error('[profiles.select]', error)
    return { ok: false, profiles: [], message: READ_ERROR }
  }
  return { ok: true, profiles: data ?? [] }
}

export async function updateRole(id, role) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }
  if (!ROLE_OPTIONS.some((option) => option.value === role)) {
    return { ok: false, message: 'صلاحية غير معروفة.' }
  }

  const { error } = await supabase.from('profiles').update({ role }).eq('id', id)

  if (error) {
    console.error('[profiles.update]', error)
    return { ok: false, message: error.code === '42501' ? 'لا تملك صلاحية تغيير الأدوار.' : WRITE_ERROR }
  }
  return { ok: true }
}
