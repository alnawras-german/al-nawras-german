import { supabase } from '@/lib/supabase'

/** أرقام المحتوى الحقيقية للوحة التحكم — بلا أي قيم تجريبية. */
export async function fetchContentStats() {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const countOf = (table, apply) => {
    let query = supabase.from(table).select('id', { count: 'exact', head: true })
    if (apply) query = apply(query)
    return query
  }

  const [services, activeServices, articles, publishedArticles, coverage, newMessages] = await Promise.all([
    countOf('services'),
    countOf('services', (query) => query.eq('is_active', true)),
    countOf('articles'),
    countOf('articles', (query) => query.eq('status', 'published')),
    countOf('coverage_areas'),
    countOf('contact_messages', (query) => query.eq('status', 'new')),
  ])

  const failed = [services, activeServices, articles, publishedArticles, coverage, newMessages].find(
    (result) => result.error,
  )
  if (failed) {
    console.error('[dashboard.stats]', failed.error)
    return { ok: false, message: 'تعذّر تحميل أرقام المحتوى.' }
  }

  return {
    ok: true,
    stats: {
      services: services.count ?? 0,
      services_active: activeServices.count ?? 0,
      articles: articles.count ?? 0,
      articles_published: publishedArticles.count ?? 0,
      coverage: coverage.count ?? 0,
      messages_new: newMessages.count ?? 0,
    },
  }
}
