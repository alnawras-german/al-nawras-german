import { Link, Navigate, useLocation } from 'react-router-dom'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import Icon from '@/components/ui/Icon'
import { PATHS } from '@/routes/paths'
import { useAuth } from '@/hooks/useAuth'

function Screen({ icon, title, description, children }) {
  return (
    <div className="grid min-h-screen place-items-center bg-navy-950 px-5 py-16 text-center text-sand-50">
      <Container className="max-w-lg">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-gold-400/30 bg-gold-400/10 text-gold-300">
          <Icon name={icon} className="size-6" />
        </span>
        <h1 className="mt-6 text-xl text-white sm:text-2xl">{title}</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-navy-100/70">{description}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{children}</div>
      </Container>
    </div>
  )
}

/**
 * حماية مسارات الإدارة. هذه طبقة عرض فقط —
 * القراءة والكتابة مقيّدتان بسياسات RLS في قاعدة البيانات.
 */
export default function RequireAdmin({ children }) {
  const { configured, loading, session, canManageRequests, profileError, signOut } = useAuth()
  const location = useLocation()

  if (!configured) {
    return (
      <Screen
        icon="layers"
        title="لوحة التحكم غير مهيأة"
        description="لم تُضف مفاتيح Supabase بعد. أضف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في ملف .env ثم أعد تشغيل الخادم."
      >
        <Link to={PATHS.home}>
          <Button variant="ghostLight" size="md">
            العودة للموقع
          </Button>
        </Link>
      </Screen>
    )
  }

  if (loading) {
    return (
      <Screen icon="clock" title="جارٍ التحقق من الجلسة…" description="لحظات ويتم التأكد من صلاحيتك." />
    )
  }

  if (!session) {
    return <Navigate to={PATHS.adminLogin} state={{ from: location.pathname }} replace />
  }

  if (profileError) {
    return (
      <Screen
        icon="shield"
        title="تعذّر التحقق من صلاحيتك"
        description="لم نتمكن من قراءة بيانات الحساب. أعد المحاولة، وإذا تكرر الخطأ راجع مدير النظام."
      >
        <Button size="md" onClick={signOut}>
          تسجيل الخروج
        </Button>
      </Screen>
    )
  }

  if (!canManageRequests) {
    return (
      <Screen
        icon="shield"
        title="هذا الحساب لا يملك صلاحية الإدارة"
        description="الحساب مسجّل، لكن لا يوجد له دور admin أو staff في جدول الصلاحيات. راجع مدير النظام."
      >
        <Button size="md" onClick={signOut}>
          تسجيل الخروج
        </Button>
        <Link to={PATHS.home}>
          <Button variant="ghostLight" size="md">
            العودة للموقع
          </Button>
        </Link>
      </Screen>
    )
  }

  return children
}
