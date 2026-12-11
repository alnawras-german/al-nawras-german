import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Container from '@/components/ui/Container'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import Logo from '@/components/ui/Logo'
import { PATHS } from '@/routes/paths'
import { useAuth } from '@/hooks/useAuth'

export default function AdminLoginPage() {
  const { configured, loading, session, canManageRequests, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from ?? PATHS.admin

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!loading && session && canManageRequests) {
      navigate(from, { replace: true })
    }
  }, [loading, session, canManageRequests, navigate, from])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return

    if (!email.trim() || !password) {
      setError('أدخل البريد الإلكتروني وكلمة المرور.')
      return
    }

    setSubmitting(true)
    setError('')
    const result = await signIn(email, password)
    setSubmitting(false)

    if (!result.ok) {
      setError(result.message)
      return
    }

    navigate(from, { replace: true })
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-navy-950 text-sand-50">
      <div className="pattern-grid absolute inset-0 opacity-30" aria-hidden="true" />
      <div
        className="absolute -top-40 start-1/3 size-[30rem] rounded-full bg-gold-500/10 blur-3xl"
        aria-hidden="true"
      />

      <Container className="relative flex flex-1 flex-col justify-center py-14">
        <div className="mx-auto w-full max-w-md">
          <div className="flex justify-center">
            <Logo tone="light" />
          </div>

          <div className="mt-8 rounded-[2rem] border border-white/10 bg-white/[0.04] p-7 sm:p-8">
            <h1 className="text-xl text-white sm:text-2xl">تسجيل دخول الإدارة</h1>
            <p className="mt-2 text-sm leading-relaxed text-navy-100/65">
              هذه الصفحة مخصّصة لحسابات الإدارة فقط. لا يوجد تسجيل حساب جديد من الموقع.
            </p>

            {!configured ? (
              <div className="mt-6 rounded-2xl border border-gold-400/30 bg-gold-400/10 px-4 py-3 text-sm text-gold-200">
                قاعدة البيانات غير مهيأة بعد. أضف مفاتيح Supabase في ملف .env أولًا.
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className="text-sm font-medium text-sand-100">
                    البريد الإلكتروني
                  </label>
                  <input
                    id="email"
                    type="email"
                    dir="ltr"
                    autoComplete="username"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      setError('')
                    }}
                    aria-invalid={Boolean(error)}
                    className="w-full rounded-2xl border border-white/15 bg-navy-950/60 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-navy-200/40 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/25"
                    placeholder="name@company.com"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="password" className="text-sm font-medium text-sand-100">
                    كلمة المرور
                  </label>
                  <input
                    id="password"
                    type="password"
                    dir="ltr"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      setError('')
                    }}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'login-error' : undefined}
                    className="w-full rounded-2xl border border-white/15 bg-navy-950/60 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-navy-200/40 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/25"
                    placeholder="••••••••"
                  />
                </div>

                {error ? (
                  <p
                    id="login-error"
                    role="alert"
                    className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
                  >
                    {error}
                  </p>
                ) : null}

                <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                  {submitting ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-navy-950/30 border-t-navy-950" />
                      جارٍ الدخول…
                    </>
                  ) : (
                    'دخول'
                  )}
                </Button>

                {session && !canManageRequests ? (
                  <p className="rounded-2xl border border-gold-400/30 bg-gold-400/10 px-4 py-3 text-xs leading-relaxed text-gold-200">
                    الحساب الحالي مسجّل لكنه لا يملك دور admin أو staff. راجع مدير النظام.
                  </p>
                ) : null}
              </form>
            )}
          </div>

          <Link
            to={PATHS.home}
            className="mt-6 inline-flex items-center justify-center gap-2 text-xs text-navy-100/60 transition-colors hover:text-gold-300"
          >
            <Icon name="arrow" className="size-3.5 rotate-180" />
            العودة إلى الموقع
          </Link>
        </div>
      </Container>
    </div>
  )
}
