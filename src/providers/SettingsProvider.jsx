import { useCallback, useEffect, useMemo, useState } from 'react'
import { SettingsContext } from '@/providers/settingsContext'
import { fetchPublicSettings } from '@/services/settingsService'
import { siteConfig } from '@/lib/siteConfig'

/**
 * إعدادات الموقع القادمة من قاعدة البيانات.
 * تظهر قيم siteConfig كاحتياط فقط حتى تصل البيانات، فلا تبقى الصفحة فارغة.
 */
export default function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(null)
  const [status, setStatus] = useState('loading')
  const [reloadToken, setReloadToken] = useState(0)

  const reload = useCallback(() => setReloadToken((value) => value + 1), [])

  useEffect(() => {
    let cancelled = false
    fetchPublicSettings().then((result) => {
      if (cancelled) return
      if (result.ok) {
        setSettings(result.settings)
        setStatus(result.settings ? 'ready' : 'empty')
      } else {
        setStatus('error')
      }
    })
    return () => {
      cancelled = true
    }
  }, [reloadToken])

  const value = useMemo(() => {
    const merged = {
      company_name: settings?.company_name || siteConfig.fullName,
      tagline: settings?.tagline || siteConfig.tagline,
      logo_path: settings?.logo_path || '',
      favicon_path: settings?.favicon_path || '',
      phone_calls: settings?.phone_calls || '',
      phone_whatsapp: settings?.phone_whatsapp || '',
      email: settings?.email || '',
      address: settings?.address || '',
      working_hours: settings?.working_hours || '',
      facebook_url: settings?.facebook_url || '',
      instagram_url: settings?.instagram_url || '',
      tiktok_url: settings?.tiktok_url || '',
      hero_title: settings?.hero_title || '',
      hero_subtitle: settings?.hero_subtitle || '',
      hero_cta_label: settings?.hero_cta_label || 'اطلب خدمة',
      about_intro: settings?.about_intro || '',
      about_mission: settings?.about_mission || '',
      about_vision: settings?.about_vision || '',
      about_values: settings?.about_values || '',
      footer_note: settings?.footer_note || '',
      seo_title: settings?.seo_title || '',
      seo_description: settings?.seo_description || '',
      privacy_policy: settings?.privacy_policy || '',
    }

    return { settings: merged, raw: settings, status, reload }
  }, [settings, status, reload])

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
