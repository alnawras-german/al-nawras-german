import { supabaseConfig, isSupabaseConfigured } from '@/lib/supabase'

/**
 * فحص اتصال حقيقي بقاعدة البيانات عبر واجهة REST الخاصة بـSupabase.
 * لا يعتمد على وجود جداول معيّنة، لذلك يصلح للمرحلة الأولى.
 *
 * @returns {Promise<{state: 'connected'|'unconfigured'|'error', latencyMs?: number, message?: string}>}
 */
export async function checkDatabaseConnection() {
  if (!isSupabaseConfigured) {
    return { state: 'unconfigured' }
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)
  const startedAt = performance.now()

  try {
    // استعلام حقيقي على جدول عام: جذر REST يعيد 401 مع المفاتيح الجديدة،
    // فكان يظهر «تعذّر الاتصال» رغم أن كل شيء يعمل.
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY.trim()
    const response = await fetch(`${supabaseConfig.url}/rest/v1/site_settings_public?select=id&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: controller.signal,
    })

    const latencyMs = Math.round(performance.now() - startedAt)

    if (!response.ok) {
      return { state: 'error', latencyMs, message: `HTTP ${response.status}` }
    }

    return { state: 'connected', latencyMs }
  } catch (error) {
    return {
      state: 'error',
      message: error?.name === 'AbortError' ? 'انتهت مهلة الاتصال' : 'تعذّر الوصول للخادم',
    }
  } finally {
    clearTimeout(timeout)
  }
}
