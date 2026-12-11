import { supabase } from '@/lib/supabase'

const LIST_ERROR = 'تعذّر تحميل المقالات.'
const WRITE_ERROR = 'تعذّر حفظ المقال. حاول مرة أخرى.'

const PUBLIC_COLUMNS =
  'id, title, slug, excerpt, cover_image_path, published_at, created_at, category_id, article_categories ( id, name, slug )'

const ADMIN_COLUMNS =
  'id, title, slug, excerpt, content, cover_image_path, status, published_at, category_id, seo_title, seo_description, created_at, updated_at'

/** المقالات المنشورة فقط، الأحدث أولًا. */
export async function fetchPublishedArticles({ limit = 9, categoryId = null } = {}) {
  if (!supabase) return { ok: false, articles: [], message: 'قاعدة البيانات غير مهيأة بعد.' }

  let query = supabase
    .from('articles')
    .select(PUBLIC_COLUMNS)
    .eq('status', 'published')
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false })
    .limit(limit)

  if (categoryId) query = query.eq('category_id', categoryId)

  const { data, error } = await query
  if (error) {
    console.error('[articles.select.public]', error)
    return { ok: false, articles: [], message: LIST_ERROR }
  }
  return { ok: true, articles: data ?? [] }
}

/** مقال واحد بالمعرّف — المنشور فقط. */
export async function fetchArticleBySlug(slug) {
  if (!supabase) return { ok: false, article: null, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { data, error } = await supabase
    .from('articles')
    .select(
      'id, title, slug, excerpt, content, cover_image_path, published_at, category_id, seo_title, seo_description, article_categories ( id, name, slug )',
    )
    .eq('slug', slug)
    .eq('status', 'published')
    .lte('published_at', new Date().toISOString())
    .maybeSingle()

  if (error) {
    console.error('[articles.select.slug]', error)
    return { ok: false, article: null, message: LIST_ERROR }
  }
  return { ok: true, article: data ?? null }
}

/** مقالات ذات صلة: نفس التصنيف أولًا، ثم الأحدث. */
export async function fetchRelatedArticles(article, limit = 3) {
  if (!supabase || !article) return { ok: true, articles: [] }

  const { data, error } = await supabase
    .from('articles')
    .select(PUBLIC_COLUMNS)
    .eq('status', 'published')
    .lte('published_at', new Date().toISOString())
    .neq('id', article.id)
    .order('published_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('[articles.select.related]', error)
    return { ok: false, articles: [] }
  }
  return { ok: true, articles: data ?? [] }
}

/** كل التصنيفات المفعّلة — للتصفية في الموقع. */
export async function fetchActiveCategories() {
  if (!supabase) return { ok: false, categories: [] }

  const { data, error } = await supabase
    .from('article_categories')
    .select('id, name, slug')
    .eq('is_active', true)
    .order('display_order', { ascending: true })

  if (error) {
    console.error('[categories.select.public]', error)
    return { ok: false, categories: [] }
  }
  return { ok: true, categories: data ?? [] }
}

/* ------------------------------ الإدارة ------------------------------ */

export async function fetchAllArticles() {
  if (!supabase) return { ok: false, articles: [], message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { data, error } = await supabase
    .from('articles')
    .select(ADMIN_COLUMNS)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[articles.select.admin]', error)
    return { ok: false, articles: [], message: LIST_ERROR }
  }
  return { ok: true, articles: data ?? [] }
}

export async function fetchArticleById(id) {
  if (!supabase) return { ok: false, article: null, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { data, error } = await supabase.from('articles').select(ADMIN_COLUMNS).eq('id', id).maybeSingle()

  if (error) {
    console.error('[articles.select.id]', error)
    return { ok: false, article: null, message: LIST_ERROR }
  }
  return { ok: true, article: data ?? null }
}

function articlePayload(payload) {
  return {
    title: payload.title,
    slug: payload.slug,
    excerpt: payload.excerpt || null,
    content: payload.content,
    category_id: payload.category_id || null,
    cover_image_path: payload.cover_image_path || null,
    status: payload.status,
    seo_title: payload.seo_title || null,
    seo_description: payload.seo_description || null,
  }
}

export async function createArticle(payload) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { data, error } = await supabase
    .from('articles')
    .insert(articlePayload(payload))
    .select('id')
    .single()

  if (error) {
    console.error('[articles.insert]', error)
    return { ok: false, message: error.code === '23505' ? 'المعرّف مستخدم بالفعل.' : WRITE_ERROR }
  }
  return { ok: true, id: data.id }
}

export async function updateArticle(id, payload) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { error } = await supabase.from('articles').update(articlePayload(payload)).eq('id', id)

  if (error) {
    console.error('[articles.update]', error)
    return { ok: false, message: error.code === '23505' ? 'المعرّف مستخدم بالفعل.' : WRITE_ERROR }
  }
  return { ok: true }
}

export async function deleteArticle(id) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { error } = await supabase.from('articles').delete().eq('id', id)

  if (error) {
    console.error('[articles.delete]', error)
    return { ok: false, message: 'تعذّر حذف المقال.' }
  }
  return { ok: true }
}

/* --------------------------- تصنيفات المقالات --------------------------- */

export async function fetchAllCategories() {
  if (!supabase) return { ok: false, categories: [], message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { data, error } = await supabase
    .from('article_categories')
    .select('id, name, slug, description, is_active, display_order')
    .order('display_order', { ascending: true })

  if (error) {
    console.error('[categories.select.admin]', error)
    return { ok: false, categories: [], message: 'تعذّر تحميل التصنيفات.' }
  }
  return { ok: true, categories: data ?? [] }
}

export async function createCategory(payload) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { error } = await supabase.from('article_categories').insert({
    name: payload.name,
    slug: payload.slug,
    description: payload.description || null,
    display_order: payload.display_order ?? 0,
    is_active: payload.is_active ?? true,
  })

  if (error) {
    console.error('[categories.insert]', error)
    return { ok: false, message: error.code === '23505' ? 'الاسم أو المعرّف مستخدم بالفعل.' : 'تعذّر حفظ التصنيف.' }
  }
  return { ok: true }
}

export async function updateCategory(id, payload) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { error } = await supabase
    .from('article_categories')
    .update({
      name: payload.name,
      slug: payload.slug,
      description: payload.description || null,
      display_order: payload.display_order ?? 0,
      is_active: payload.is_active ?? true,
    })
    .eq('id', id)

  if (error) {
    console.error('[categories.update]', error)
    return { ok: false, message: 'تعذّر حفظ التصنيف.' }
  }
  return { ok: true }
}

export async function deleteCategory(id) {
  if (!supabase) return { ok: false, message: 'قاعدة البيانات غير مهيأة بعد.' }

  const { error } = await supabase.from('article_categories').delete().eq('id', id)

  if (error) {
    console.error('[categories.delete]', error)
    return { ok: false, message: 'تعذّر حذف التصنيف.' }
  }
  return { ok: true }
}
