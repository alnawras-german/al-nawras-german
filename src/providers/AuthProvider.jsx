import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AuthContext } from '@/providers/authContext'
import { fetchProfile, getSession, isAuthConfigured, onAuthStateChange, signIn, signOut } from '@/services/authService'

/**
 * يحفظ جلسة Supabase ويسترجعها، ويقرأ الدور من جدول profiles.
 * الدور هنا للعرض فقط؛ الصلاحيات الفعلية مفروضة بسياسات RLS في قاعدة البيانات.
 */
export default function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(isAuthConfigured())
  const [profileError, setProfileError] = useState(false)
  const currentUserId = useRef(null)

  const loadProfile = useCallback(async (userId) => {
    const result = await fetchProfile(userId)
    setProfile(result.profile)
    setProfileError(!result.ok)
  }, [])

  useEffect(() => {
    if (!isAuthConfigured()) return undefined

    let active = true

    getSession().then(async (current) => {
      if (!active) return
      setSession(current)
      currentUserId.current = current?.user?.id ?? null
      if (current?.user) await loadProfile(current.user.id)
      if (active) setLoading(false)
    })

    const unsubscribe = onAuthStateChange(async (event, nextSession) => {
      if (!active) return
      setSession(nextSession ?? null)

      const nextUserId = nextSession?.user?.id ?? null
      if (!nextUserId) {
        currentUserId.current = null
        setProfile(null)
        setProfileError(false)
        setLoading(false)
        return
      }

      // تجديد التوكن لا يستدعي إعادة قراءة الدور.
      if (event === 'TOKEN_REFRESHED' && currentUserId.current === nextUserId) return

      currentUserId.current = nextUserId
      await loadProfile(nextUserId)
      if (active) setLoading(false)
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [loadProfile])

  const handleSignIn = useCallback(async (email, password) => {
    const result = await signIn(email, password)
    if (result.ok && result.session?.user) {
      currentUserId.current = result.session.user.id
      setSession(result.session)
      setLoading(false)
      await loadProfile(result.session.user.id)
    }
    return result
  }, [loadProfile])

  const handleSignOut = useCallback(async () => {
    const result = await signOut()
    setSession(null)
    setProfile(null)
    setProfileError(false)
    currentUserId.current = null
    return result
  }, [])

  const value = useMemo(
    () => ({
      configured: isAuthConfigured(),
      loading,
      session,
      profile,
      role: profile?.role ?? null,
      isAdmin: profile?.role === 'admin',
      isStaff: profile?.role === 'staff',
      canManageRequests: profile?.role === 'admin' || profile?.role === 'staff',
      profileError,
      signIn: handleSignIn,
      signOut: handleSignOut,
    }),
    [loading, session, profile, profileError, handleSignIn, handleSignOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
