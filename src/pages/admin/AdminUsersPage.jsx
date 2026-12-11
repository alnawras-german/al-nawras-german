import { useCallback, useEffect, useState } from 'react'
import Container from '@/components/ui/Container'
import { useAuth } from '@/hooks/useAuth'
import { ROLE_OPTIONS, listProfiles, updateRole } from '@/services/usersService'

const ROLE_BADGE = {
  admin: 'border-gold-400/40 text-gold-200',
  staff: 'border-emerald-400/40 text-emerald-200',
  pending: 'border-white/15 text-navy-100/60',
}

/** المستخدمون والصلاحيات — المدير فقط. */
export default function AdminUsersPage() {
  const { isAdmin, session } = useAuth()
  const [profiles, setProfiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [savingId, setSavingId] = useState('')
  const myId = session?.user?.id ?? ''

  const [refreshToken, setRefreshToken] = useState(0)

  const load = useCallback(() => {
    setLoading(true)
    setRefreshToken((value) => value + 1)
  }, [])

  useEffect(() => {
    if (!isAdmin) return undefined
    let active = true
    ;(async () => {
      const result = await listProfiles()
      if (!active) return
      setProfiles(result.profiles)
      if (!result.ok) setError(result.message ?? 'تعذّر تحميل المستخدمين.')
      setLoading(false)
    })()
    return () => {
      active = false
    }
  }, [isAdmin, refreshToken])

  const changeRole = async (profile, role) => {
    setError('')
    setMessage('')
    setSavingId(profile.id)
    const result = await updateRole(profile.id, role)
    setSavingId('')

    if (!result.ok) {
      setError(result.message)
      return
    }
    setMessage(`تم تحديث صلاحية ${profile.full_name || 'الحساب'} إلى ${ROLE_OPTIONS.find((o) => o.value === role)?.label}.`)
    load()
  }

  if (!isAdmin) {
    return (
      <Container className="py-10">
        <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-navy-100/70">
          إدارة المستخدمين متاحة للمدير فقط.
        </p>
      </Container>
    )
  }

  return (
    <Container className="py-10">
      <h1 className="text-2xl text-white sm:text-3xl">المستخدمون والصلاحيات</h1>
      <p className="mt-2 max-w-2xl text-sm text-navy-100/60">
        الحسابات تُنشأ من لوحة Supabase (Authentication)، وهنا تُمنح الصلاحية فقط. لا يمكنك تغيير صلاحية حسابك بنفسك.
      </p>

      {message ? (
        <p role="status" className="mt-5 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-xs text-emerald-200">
          {message}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-5 rounded-2xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-xs text-rose-200">
          {error}
        </p>
      ) : null}

      {loading ? (
        <p className="mt-8 text-sm text-navy-100/60">جارٍ تحميل المستخدمين…</p>
      ) : profiles.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-white/10 bg-white/5 px-4 py-6 text-center text-sm text-navy-100/60">
          لا توجد حسابات بعد.
        </p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {profiles.map((profile) => {
            const isMe = profile.id === myId
            return (
              <li
                key={profile.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm text-white">
                    {profile.full_name || 'بدون اسم'}
                    {isMe ? <span className="ms-2 text-[11px] text-navy-100/50">(أنت)</span> : null}
                  </p>
                  <p dir="ltr" className="truncate text-left text-[11px] text-navy-100/40">
                    {profile.id}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] ${ROLE_BADGE[profile.role] ?? ROLE_BADGE.pending}`}>
                    {ROLE_OPTIONS.find((option) => option.value === profile.role)?.label ?? profile.role}
                  </span>
                  <select
                    value={profile.role}
                    disabled={isMe || savingId === profile.id}
                    onChange={(event) => changeRole(profile, event.target.value)}
                    className="rounded-xl border border-white/15 bg-navy-900 px-3 py-1.5 text-xs text-white outline-none focus:border-gold-400/60 disabled:opacity-40"
                    aria-label={`صلاحية ${profile.full_name || 'الحساب'}`}
                  >
                    {ROLE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Container>
  )
}
