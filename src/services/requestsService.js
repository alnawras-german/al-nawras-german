import { supabase } from '@/lib/supabase'

const SUBMIT_ERROR = 'تعذّر إرسال الطلب. تحقق من الاتصال وحاول مرة أخرى.'
const LOAD_ERROR = 'تعذّر تحميل الطلبات. حاول تحديث الصفحة.'
const UPDATE_ERROR = 'تعذّر تحديث الطلب. حاول مرة أخرى.'
const DELETE_ERROR = 'تعذّر حذف الطلب. حاول مرة أخرى.'

const REQUEST_COLUMNS =
  'id, client_reference, customer_name, phone, governorate, city, service_id, problem_description, ' +
  'preferred_contact_method, status, admin_notes, created_at, updated_at, service:services(name)'

const notConfigured = () => ({
  ok: false,
  message: 'قاعدة البيانات غير مهيأة بعد. أضف مفاتيح Supabase في ملف .env.',
})

const REFERENCE_ALPHABET = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ'

/** رقم مرجعي قصير يُنشأ في المتصفح، لأن الزائر لا يملك صلاحية قراءة الصف بعد إدخاله. */
function createReference() {
  const bytes = new Uint8Array(6)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes)
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256)
    }
  }
  const code = Array.from(bytes, (byte) => REFERENCE_ALPHABET[byte % REFERENCE_ALPHABET.length]).join('')
  return `AN-${code}`
}

/** يمنع كسر صيغة فلتر PostgREST داخل البحث النصي. */
function sanitizeSearch(value) {
  return value.replace(/[%,()*\\]/g, ' ').trim()
}

/**
 * إرسال طلب خدمة من الزائر. لا يعود بالنجاح إلا إذا أكّدت قاعدة البيانات الإدخال.
 */
export async function submitServiceRequest(payload) {
  if (!supabase) return notConfigured()

  const clientReference = createReference()

  // إدخال فقط: سياسة RLS تسمح للزائر بالإضافة ولا تسمح بالقراءة، لذلك لا نطلب
  // إرجاع الصف (.select) بعد الإدخال. رقم الطلب يُنشأ في المتصفح ويُحفظ معه.
  const { error } = await supabase
    .from('service_requests')
    .insert({
      customer_name: payload.customer_name,
      phone: payload.phone,
      governorate: payload.governorate,
      city: payload.city,
      service_id: payload.service_id,
      problem_description: payload.problem_description,
      preferred_contact_method: payload.preferred_contact_method,
      status: 'new',
      client_reference: clientReference,
    })

  if (error) {
    console.error('[service_requests.insert]', error)
    return { ok: false, message: SUBMIT_ERROR }
  }

  return { ok: true, reference: clientReference }
}

/**
 * قراءة الطلبات للإدارة: بحث بالاسم أو الهاتف، فلترة بالحالة والتاريخ، وترقيم صفحات.
 */
export async function fetchRequests({ status = 'all', search = '', dateRange = 'all', page = 1, pageSize = 10 } = {}) {
  if (!supabase) return notConfigured()

  const from = Math.max(0, (page - 1) * pageSize)

  let query = supabase
    .from('service_requests')
    .select(REQUEST_COLUMNS, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, from + pageSize - 1)

  if (status !== 'all') query = query.eq('status', status)

  if (dateRange !== 'all') {
    const since = new Date()
    if (dateRange === 'today') since.setHours(0, 0, 0, 0)
    if (dateRange === '7') since.setDate(since.getDate() - 7)
    if (dateRange === '30') since.setDate(since.getDate() - 30)
    query = query.gte('created_at', since.toISOString())
  }

  const term = sanitizeSearch(search)
  if (term) {
    query = query.or(`customer_name.ilike.%${term}%,phone.ilike.%${term}%`)
  }

  const { data, error, count } = await query

  if (error) {
    console.error('[service_requests.select]', error)
    return { ok: false, message: LOAD_ERROR }
  }

  return { ok: true, requests: data ?? [], total: count ?? 0 }
}

/** أرقام لوحة النظرة العامة، من قاعدة البيانات مباشرة. */
export async function fetchRequestStats() {
  if (!supabase) return notConfigured()

  const statuses = ['new', 'in_progress', 'completed', 'cancelled']

  const [totalResult, ...statusResults] = await Promise.all([
    supabase.from('service_requests').select('id', { count: 'exact', head: true }),
    ...statuses.map((status) =>
      supabase.from('service_requests').select('id', { count: 'exact', head: true }).eq('status', status),
    ),
  ])

  const failed = [totalResult, ...statusResults].find((result) => result.error)
  if (failed) {
    console.error('[service_requests.count]', failed.error)
    return { ok: false, message: LOAD_ERROR }
  }

  const stats = { total: totalResult.count ?? 0 }
  statuses.forEach((status, index) => {
    stats[status] = statusResults[index].count ?? 0
  })

  return { ok: true, stats }
}

/** آخر الطلبات لعرضها في لوحة النظرة العامة. */
export async function fetchRecentRequests(limit = 5) {
  if (!supabase) return notConfigured()

  const { data, error } = await supabase
    .from('service_requests')
    .select(REQUEST_COLUMNS)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('[service_requests.recent]', error)
    return { ok: false, message: LOAD_ERROR }
  }

  return { ok: true, requests: data ?? [] }
}

/** تحديث الحالة والملاحظات الداخلية. الموظف يغيّر هذين الحقلين فقط. */
export async function updateRequest(id, { status, admin_notes }) {
  if (!supabase) return notConfigured()

  const patch = {}
  if (status) patch.status = status
  if (admin_notes !== undefined) patch.admin_notes = admin_notes.trim() === '' ? null : admin_notes

  const { data, error } = await supabase
    .from('service_requests')
    .update(patch)
    .eq('id', id)
    .select(REQUEST_COLUMNS)
    .single()

  if (error) {
    console.error('[service_requests.update]', error)
    return { ok: false, message: UPDATE_ERROR }
  }

  return { ok: true, request: data }
}

export async function deleteRequest(id) {
  if (!supabase) return notConfigured()

  const { error } = await supabase.from('service_requests').delete().eq('id', id)

  if (error) {
    console.error('[service_requests.delete]', error)
    return { ok: false, message: DELETE_ERROR }
  }

  return { ok: true }
}
