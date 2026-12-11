import { supabase } from '@/lib/supabase'

const NETWORK_ERROR = 'تعذّر الاتصال بالخادم. تحقق من الإنترنت وحاول مرة أخرى.'

/** رسائل عربية واضحة بدل رسائل Supabase الإنجليزية. */
function mapAuthError(error) {
  const code = error?.code ?? ''
  const message = error?.message ?? ''

  if (code === 'invalid_credentials' || /invalid login credentials/i.test(message)) {
    return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
  }
  if (code === 'email_not_confirmed' || /email not confirmed/i.test(message)) {
    return 'هذا الحساب لم يُفعّل بعد. راجع مدير النظام.'
  }
  if (code === 'over_request_rate_limit' || /rate limit/i.test(message)) {
    return 'محاولات دخول كثيرة. انتظر قليلًا ثم حاول مرة أخرى.'
  }
  if (code === 'session_not_found' || /session/i.test(message)) {
    return 'انتهت صلاحية الجلسة. سجّل الدخول من جديد.'
  }
  if (/fetch|network/i.test(message)) return NETWORK_ERROR
  return 'تعذّر تسجيل الدخول. حاول مرة أخرى.'
}

export function isAuthConfigured() {
  return Boolean(supabase)
}

export async function getSession() {
  if (!supabase) return null
  const { data, error } = await supabase.auth.getSession()
  if (error) {
    console.error('[auth.getSession]', error)
    return null
  }
  return data.session ?? null
}

export async function signIn(email, password) {
  if (!supabase) {
    return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد. أضف مفاتيح Supabase في ملف .env.' }
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error) {
    console.error('[auth.signInWithPassword]', error)
    return { ok: false, message: mapAuthError(error) }
  }

  return { ok: true, session: data.session }
}

export async function signOut() {
  if (!supabase) return { ok: true }
  const { error } = await supabase.auth.signOut()
  if (error) {
    console.error('[auth.signOut]', error)
    return { ok: false, message: 'تعذّر إنهاء الجلسة. حاول مرة أخرى.' }
  }
  return { ok: true }
}

/** صف الحساب في جدول profiles: الاسم والدور المعتمد. */
export async function fetchProfile(userId) {
  if (!supabase || !userId) return { ok: false, profile: null }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role')
    .eq('id', userId)
    .maybeSingle()

  if (error) {
    console.error('[profiles.select]', error)
    return { ok: false, profile: null, message: 'تعذّر تحميل صلاحيات الحساب.' }
  }

  return { ok: true, profile: data ?? null }
}

export function onAuthStateChange(callback) {
  if (!supabase) return () => {}
  const { data } = supabase.auth.onAuthStateChange((event, session) => callback(event, session))
  return () => data.subscription.unsubscribe()
}
