import { supabase } from '@/lib/supabase'

const LIST_ERROR = 'تعذّر تحميل الرسائل.'
const WRITE_ERROR = 'تعذّر تنفيذ العملية. حاول مرة أخرى.'

/** إرسال رسالة من صفحة التواصل — إدخال فقط، بلا قراءة. */
export async function sendContactMessage(payload) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  try {
    const { error } = await supabase.from('contact_messages').insert({
      name: payload.name,
      phone: payload.phone,
      email: payload.email || null,
      subject: payload.subject || null,
      message: payload.message,
    })

    if (error) {
      console.error('[contact.insert]', error)
      return { ok: false, message: 'تعذّر إرسال الرسالة. حاول مرة أخرى.' }
    }
    return { ok: true }
  } catch (error) {
    console.error('[contact.insert] network', error)
    return { ok: false, message: 'تعذّر إرسال الرسالة. تحقّق من الاتصال وحاول مرة أخرى.' }
  }
}

export async function fetchMessages({ search = '', status = 'all' } = {}) {
  if (!supabase) return { ok: false, messages: [], message: 'قاعدة البيانات غير مهيأة بعد.' }

  let query = supabase
    .from('contact_messages')
    .select('id, name, phone, email, subject, message, status, created_at')
    .order('created_at', { ascending: false })
    .limit(200)

  if (status !== 'all') query = query.eq('status', status)

  const term = search.trim()
  if (term) {
    const safe = term.replace(/[%,]/g, ' ')
    query = query.or(`name.ilike.%${safe}%,phone.ilike.%${safe}%,message.ilike.%${safe}%,subject.ilike.%${safe}%`)
  }

  const { data, error } = await query
  if (error) {
    console.error('[contact.select]', error)
    return { ok: false, messages: [], message: LIST_ERROR }
  }
  return { ok: true, messages: data ?? [] }
}

export async function updateMessageStatus(id, status) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { error } = await supabase.from('contact_messages').update({ status }).eq('id', id)

  if (error) {
    console.error('[contact.update]', error)
    return { ok: false, message: WRITE_ERROR }
  }
  return { ok: true }
}

export async function deleteMessage(id) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { error } = await supabase.from('contact_messages').delete().eq('id', id)

  if (error) {
    console.error('[contact.delete]', error)
    return { ok: false, message: 'تعذّر حذف الرسالة.' }
  }
  return { ok: true }
}
