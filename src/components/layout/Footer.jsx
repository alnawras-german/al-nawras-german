import { Link } from 'react-router-dom'
import Container from '@/components/ui/Container'
import Logo from '@/components/ui/Logo'
import Icon from '@/components/ui/Icon'
import { NAV_ITEMS, PATHS } from '@/routes/paths'
import { useSettings } from '@/hooks/useSettings'
import { displayNumber, telHref, whatsappHref } from '@/utils/contact'

export default function Footer() {
  const year = new Date().getFullYear()
  const { settings } = useSettings()

  const callLink = telHref(settings.phone_calls)
  const waLink = whatsappHref(settings.phone_whatsapp, 'السلام عليكم، أرغب في الاستفسار عن خدمة إبادة')

  return (
    <footer className="relative overflow-hidden bg-navy-950 text-sand-100">
      <div className="pattern-grid absolute inset-0 opacity-30" aria-hidden="true" />
      <div className="absolute -top-24 start-1/3 size-72 rounded-full bg-gold-500/10 blur-3xl" aria-hidden="true" />

      <Container className="relative py-14">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo tone="light" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-navy-100/70">{settings.tagline}</p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-navy-100/45">{settings.company_name}</p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-white">روابط سريعة</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-navy-100/70">
              {NAV_ITEMS.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className="inline-flex items-center py-1 transition-colors hover:text-gold-300">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to={PATHS.requestService} className="inline-flex items-center py-1 transition-colors hover:text-gold-300">
                  اطلب خدمة
                </Link>
              </li>
              <li>
                <Link to={PATHS.privacy} className="inline-flex items-center py-1 transition-colors hover:text-gold-300">
                  سياسة الخصوصية
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-white">بيانات التواصل</h3>
            <ul className="mt-4 space-y-3 text-sm text-navy-100/70">
              {callLink ? (
                <li>
                  <a href={callLink} className="flex items-center gap-2 py-0.5 transition-colors hover:text-gold-300">
                    <Icon name="phone" className="size-4 text-gold-400/80" />
                    <span className="text-[11px] text-navy-100/50">مكالمات</span>
                    <span dir="ltr">{displayNumber(settings.phone_calls)}</span>
                  </a>
                </li>
              ) : null}
              {waLink ? (
                <li>
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 transition-colors hover:text-emerald-300"
                  >
                    <Icon name="whatsapp" className="size-4 text-emerald-400/80" />
                    <span className="text-[11px] text-navy-100/50">واتساب</span>
                    <span dir="ltr">{displayNumber(settings.phone_whatsapp)}</span>
                  </a>
                </li>
              ) : null}
              {settings.email ? (
                <li>
                  <a
                    href={`mailto:${settings.email}`}
                    className="flex items-center gap-2 py-0.5 transition-colors hover:text-gold-300"
                  >
                    <Icon name="mail" className="size-4 text-gold-400/80" />
                    <span dir="ltr" className="break-all text-xs">
                      {settings.email}
                    </span>
                  </a>
                </li>
              ) : null}
              {settings.address ? (
                <li className="flex items-start gap-2 text-xs leading-relaxed">
                  <Icon name="pin" className="mt-0.5 size-4 text-gold-400/80" />
                  {settings.address}
                </li>
              ) : null}
              {settings.working_hours ? (
                <li className="flex items-center gap-2 text-xs">
                  <Icon name="clock" className="size-4 text-gold-400/80" />
                  {settings.working_hours}
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-navy-200/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.company_name}
            {settings.footer_note ? ` — ${settings.footer_note}` : ''}
          </p>
          <div className="flex items-center gap-4">
            <Link to={PATHS.privacy} className="inline-flex items-center py-1 transition-colors hover:text-gold-300">
              سياسة الخصوصية
            </Link>
            <Link to={PATHS.admin} className="inline-flex items-center py-1 transition-colors hover:text-gold-300">
              لوحة التحكم
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  )
}
