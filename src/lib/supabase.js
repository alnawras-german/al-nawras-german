import { createClient } from '@supabase/supabase-js'

/**
 * عميل Supabase — الإعداد المبدئي (المرحلة الأولى).
 *
 * القيم تُقرأ من متغيرات البيئة في ملف .env (انظر .env.example).
 * ملاحظة أمنية: مفتاح anon مصمّم للاستخدام في المتصفح، أما مفتاح
 * service_role فلا يوضع هنا ولا في أي متغير يبدأ بـ VITE_ إطلاقًا.
 */

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

/** هل تم إعداد الاتصال؟ (يُستخدم لإخفاء الوظائف التي تحتاج قاعدة بيانات) */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

export const supabaseConfig = {
  url: supabaseUrl,
  hasAnonKey: Boolean(supabaseAnonKey),
}
