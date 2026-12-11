import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Container from '@/components/ui/Container'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import { PATHS } from '@/routes/paths'
import { useAuth } from '@/hooks/useAuth'
import { checkDatabaseConnection } from '@/services/systemService'
import { fetchRecentRequests, fetchRequestStats } from '@/services/requestsService'
import { fetchContentStats } from '@/services/dashboardService'
import { STATUS_LABELS, STATUS_STYLES } from '@/lib/constants'
import { formatDateTime, shortReference } from '@/utils/format'
import { cn } from '@/utils/cn'

const DB_STATUS = {
  checking: { text: 'جارٍ الفحص…', className: 'text-navy-100/70', dot: 'bg-navy-100/50' },
  connected: { text: 'متصل بقاعدة البيانات', className: 'text-emerald-300', dot: 'bg-emerald-400' },
  unconfigured: { text: 'غير مهيأ — أضف مفاتيح Supabase في ملف .env', className: 'text-gold-300', dot: 'bg-gold-400' },
  error: { text: 'تعذّر الاتصال', className: 'text-red-300', dot: 'bg-red-400' },
}

function StatCard({ label, value, tone = 'default', loading }) {
  const tones = {
    default: 'border-white/10 bg-white/[0.04] text-white',
    gold: 'border-gold-400/30 bg-gold-400/10 text-gold-200',
  }

  return (
    <div className={cn('rounded-3xl border p-5', tones[tone])}>
      <p className="text-xs text-navy-100/60">{label}</p>
      <p className="mt-3 font-display text-3xl font-bold">
        {loading
          ? '…'
          : typeof value === 'number'
            ? value.toLocaleString('en-US')
            : (value ?? '0')}
      </p>
    </div>
  )
}

export default function AdminHomePage() {
  const { profile } = useAuth()
  const [dbStatus, setDbStatus] = useState({ state: 'checking' })
  const [stats, setStats] = useState(null)
  const [statsError, setStatsError] = useState('')
  const [recent, setRecent] = useState([])
  const [content, setContent] = useState(null)
  const [refreshToken, setRefreshToken] = useState(0)

  // الحالة مشتقة من البيانات نفسها بدل حالة تحميل منفصلة
  const loading = stats === null && !statsError

  useEffect(() => {
    let active = true

    checkDatabaseConnection().then((result) => {
      if (active) setDbStatus(result)
    })

    fetchContentStats().then((result) => {
      if (active && result.ok) setContent(result.stats)
    })

    Promise.all([fetchRequestStats(), fetchRecentRequests(5)]).then(([statsResult, recentResult]) => {
      if (!active) return

      if (statsResult.ok) {
        setStats(statsResult.stats)
        setStatsError('')
      } else {
        setStats(null)
        setStatsError(statsResult.message ?? '')
      }

      if (recentResult.ok) setRecent(recentResult.requests)
    })

    return () => {
      active = false
    }
  }, [refreshToken])

  const dbLabel = DB_STATUS[dbStatus.state] ?? DB_STATUS.checking

  return (
    <Container className="py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl text-white sm:text-3xl">لوحة التحكم</h1>
          <p className="mt-2 text-sm text-navy-100/65">
            {profile?.full_name ? `أهلًا ${profile.full_name}` : 'نظرة عامة على طلبات الخدمة'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghostLight" size="md" onClick={() => setRefreshToken((value) => value + 1)}>
            تحديث الأرقام
          </Button>
          <Link to={PATHS.adminRequests}>
            <Button size="md">إدارة الطلبات</Button>
          </Link>
        </div>
      </div>

      {statsError ? (
        <p role="alert" className="mt-6 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {statsError}
        </p>
      ) : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="إجمالي الطلبات" value={stats?.total} loading={loading} tone="gold" />
        <StatCard label="طلبات جديدة" value={stats?.new} loading={loading} />
        <StatCard label="قيد التنفيذ" value={stats?.in_progress} loading={loading} />
        <StatCard label="مكتملة" value={stats?.completed} loading={loading} />
        <StatCard label="ملغاة" value={stats?.cancelled} loading={loading} />
      </div>

      <div className="mt-8">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
          <Icon name="layers" className="size-4 text-gold-300" />
          المحتوى المنشور
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link to={PATHS.adminServices} className="transition hover:border-gold-400/40">
            <StatCard
              label="الخدمات (الظاهرة للزوار)"
              value={
                content
                  ? `${content.services_active.toLocaleString('en-US')} / ${content.services.toLocaleString('en-US')}`
                  : null
              }
              loading={content === null}
            />
          </Link>
          <Link to={PATHS.adminArticles} className="transition hover:border-gold-400/40">
            <StatCard
              label="المقالات (المنشورة)"
              value={
                content
                  ? `${content.articles_published.toLocaleString('en-US')} / ${content.articles.toLocaleString('en-US')}`
                  : null
              }
              loading={content === null}
            />
          </Link>
          <Link to={PATHS.adminCoverage} className="transition hover:border-gold-400/40">
            <StatCard label="مناطق التغطية" value={content?.coverage} loading={content === null} />
          </Link>
          <Link to={PATHS.adminMessages} className="transition hover:border-gold-400/40">
            <StatCard label="رسائل جديدة" value={content?.messages_new} loading={content === null} />
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 lg:col-span-1">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Icon name="layers" className="size-4 text-gold-300" />
            حالة قاعدة البيانات
          </h2>
          <p className={cn('mt-4 flex items-center gap-2 text-sm', dbLabel.className)}>
            <span className={cn('size-2 rounded-full', dbLabel.dot)} />
            {dbLabel.text}
          </p>
          {dbStatus.state === 'connected' && dbStatus.latencyMs ? (
            <p className="mt-2 text-xs text-navy-100/50">زمن الاستجابة: {dbStatus.latencyMs} ms</p>
          ) : null}
          {dbStatus.state === 'error' && dbStatus.message ? (
            <p className="mt-2 text-xs text-navy-100/50">التفاصيل: {dbStatus.message}</p>
          ) : null}
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Icon name="clipboard" className="size-4 text-gold-300" />
              آخر الطلبات
            </h2>
            <Link to={PATHS.adminRequests} className="text-xs text-gold-300 hover:text-gold-200">
              عرض الكل
            </Link>
          </div>

          {loading ? (
            <p className="mt-6 text-sm text-navy-100/60">جارٍ التحميل…</p>
          ) : recent.length === 0 ? (
            <p className="mt-6 rounded-2xl border border-dashed border-white/15 px-4 py-6 text-center text-sm text-navy-100/60">
              لا توجد طلبات بعد. ستظهر هنا أول لحظة وصول طلب من الموقع.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-white/5">
              {recent.map((request) => (
                <li key={request.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-white">{request.customer_name}</p>
                    <p className="mt-0.5 text-xs text-navy-100/50">
                      <span dir="ltr">{request.phone}</span> · {formatDateTime(request.created_at)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'rounded-full border px-3 py-1 text-[11px]',
                      STATUS_STYLES[request.status] ?? 'border-white/15 text-navy-100/70',
                    )}
                  >
                    {STATUS_LABELS[request.status] ?? request.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <p className="mt-8 text-xs leading-relaxed text-navy-100/40">
        رقم الطلب المختصر يظهر للعميل عند الإرسال، مثل {shortReference('00000000-0000-0000-0000-000000000000')}،
        ويُستخدم للمتابعة الهاتفية.
      </p>
    </Container>
  )
}
