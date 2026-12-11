import { Link, NavLink, Outlet } from 'react-router-dom'
import Container from '@/components/ui/Container'
import Logo from '@/components/ui/Logo'
import Icon from '@/components/ui/Icon'
import { PATHS } from '@/routes/paths'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/utils/cn'

const ADMIN_NAV = [
  { to: PATHS.admin, label: 'لوحة التحكم', end: true },
  { to: PATHS.adminRequests, label: 'الطلبات', end: false },
  { to: PATHS.adminServices, label: 'الخدمات', end: false },
  { to: PATHS.adminArticles, label: 'المقالات', end: false },
  { to: PATHS.adminCoverage, label: 'التغطية', end: false },
  { to: PATHS.adminMessages, label: 'الرسائل', end: false },
  { to: PATHS.adminImages, label: 'الصور', end: false },
  { to: PATHS.adminUsers, label: 'المستخدمون', end: false },
  { to: PATHS.adminSettings, label: 'الإعدادات', end: false },
]

const ROLE_LABELS = { admin: 'مدير', staff: 'موظف', pending: 'بدون صلاحية' }

/**
 * واجهة الإدارة — منفصلة تمامًا عن واجهة العملاء:
 * شريط علوي خاص، بلا تنقل عام، وبمساحة محتوى مستقلة.
 */
export default function AdminLayout() {
  const { session, role, signOut } = useAuth()

  return (
    <div className="flex min-h-screen flex-col bg-navy-950">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-950/95 backdrop-blur">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <Link to={PATHS.admin} aria-label="لوحة التحكم">
              <Logo tone="light" withName={false} />
            </Link>
            <span className="hidden rounded-full border border-gold-400/40 px-3 py-0.5 text-[11px] text-gold-300 sm:inline">
              لوحة التحكم
            </span>

            <nav className="flex flex-wrap items-center gap-1" aria-label="تنقل لوحة التحكم">
              {ADMIN_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'rounded-full px-3 py-1.5 text-xs transition-colors',
                      isActive
                        ? 'bg-gold-400/15 text-gold-200'
                        : 'text-navy-100/70 hover:bg-white/5 hover:text-white',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {session?.user?.email ? (
              <span className="hidden flex-col items-end leading-tight sm:flex">
                <span className="text-[11px] text-navy-100/50">
                  {ROLE_LABELS[role] ?? 'بدون دور'}
                </span>
                <span dir="ltr" className="max-w-[14rem] truncate text-xs text-sand-100">
                  {session.user.email}
                </span>
              </span>
            ) : null}

            <button
              type="button"
              onClick={signOut}
              className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-sand-100 transition-colors hover:border-red-400/50 hover:text-red-200"
            >
              خروج
            </button>

            <Link
              to={PATHS.home}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-xs text-sand-100 transition-colors hover:border-gold-400/50 hover:text-white"
            >
              <Icon name="arrow" className="size-3.5 rotate-180" />
              الموقع
            </Link>
          </div>
        </Container>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
