/**
 * يُنشئ sitemap.xml و robots.txt بعد البناء.
 * يحتاج VITE_SITE_URL في .env لكتابة روابط مطلقة صحيحة.
 * يجلب المنشور من الخدمات والمقالات عبر مفتاح anon العام (قراءة عامة فقط).
 */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const dist = path.join(root, 'dist')

function readEnv() {
  const env = { ...process.env }
  const file = path.join(root, '.env')
  if (fs.existsSync(file)) {
    for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
      if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
    }
  }
  return env
}

const env = readEnv()
const site = (env.VITE_SITE_URL ?? '').replace(/\/+$/, '')
const api = (env.VITE_SUPABASE_URL ?? '').replace(/\/+$/, '')
const key = env.VITE_SUPABASE_ANON_KEY ?? ''

const staticRoutes = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/about', priority: '0.7', changefreq: 'monthly' },
  { path: '/services', priority: '0.9', changefreq: 'monthly' },
  { path: '/coverage', priority: '0.7', changefreq: 'monthly' },
  { path: '/articles', priority: '0.8', changefreq: 'weekly' },
  { path: '/contact', priority: '0.8', changefreq: 'yearly' },
  { path: '/privacy-policy', priority: '0.3', changefreq: 'yearly' },
]

async function fetchRows(table, select, filter) {
  if (!api || !key) return []
  try {
    const res = await fetch(`${api}/rest/v1/${table}?select=${select}&${filter}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    })
    if (!res.ok) {
      console.warn(`[sitemap] ${table}: HTTP ${res.status}`)
      return []
    }
    return await res.json()
  } catch (err) {
    console.warn(`[sitemap] ${table}: ${err.message}`)
    return []
  }
}

const [services, articles] = await Promise.all([
  fetchRows('services', 'slug,updated_at', 'is_active=eq.true&order=display_order'),
  fetchRows('articles', 'slug,updated_at', 'status=eq.published&order=published_at.desc'),
])

const today = new Date().toISOString().slice(0, 10)
const entries = [
  ...staticRoutes.map((r) => ({ loc: r.path, lastmod: today, changefreq: r.changefreq, priority: r.priority })),
  ...services.filter((s) => s.slug).map((s) => ({ loc: `/services/${s.slug}`, lastmod: (s.updated_at ?? today).slice(0, 10), changefreq: 'monthly', priority: '0.8' })),
  ...articles.filter((a) => a.slug).map((a) => ({ loc: `/articles/${a.slug}`, lastmod: (a.updated_at ?? today).slice(0, 10), changefreq: 'monthly', priority: '0.6' })),
]

fs.mkdirSync(dist, { recursive: true })

if (!site) {
  fs.writeFileSync(path.join(dist, 'robots.txt'), 'User-agent: *\nAllow: /\n')
  console.warn('[sitemap] VITE_SITE_URL غير مضبوط: كُتب robots.txt فقط ولم يُكتب sitemap.xml (الروابط يجب أن تكون مطلقة).')
} else {
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map((e) =>
      [
        '  <url>',
        `    <loc>${site}${e.loc === '/' ? '/' : e.loc}</loc>`,
        `    <lastmod>${e.lastmod}</lastmod>`,
        `    <changefreq>${e.changefreq}</changefreq>`,
        `    <priority>${e.priority}</priority>`,
        '  </url>',
      ].join('\n'),
    ),
    '</urlset>',
    '',
  ].join('\n')
  fs.writeFileSync(path.join(dist, 'sitemap.xml'), xml)
  fs.writeFileSync(
    path.join(dist, 'robots.txt'),
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /admin/\n\nSitemap: ${site}/sitemap.xml\n`,
  )
  console.log(`[sitemap] ${entries.length} رابطًا كُتبت في dist/sitemap.xml`)
}
