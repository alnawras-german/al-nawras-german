import { Link } from 'react-router-dom'
import Container from '@/components/ui/Container'
import SectionHeading from '@/components/ui/SectionHeading'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import { PATHS, SECTION_IDS } from '@/routes/paths'
import { useSettings } from '@/hooks/useSettings'
import { telHref, whatsappHref, displayNumber } from '@/utils/contact'

/** قسم التواصل: كل رقم في قناته الصحيحة فقط. */
export default function ContactInfo() {
  const { settings } = useSettings()

  const callLink = telHref(settings.phone_calls)
  const waLink = whatsappHref(settings.phone_whatsapp, 'السلام عليكم، أرغب في الاستفسار عن خدمة إبادة')

  return (
    <section id={SECTION_IDS.contact} className="relative overflow-hidden bg-navy-900 py-16 text-sand-50 sm:py-20">
      <div className="pattern-grid absolute inset-0 opacity-25" aria-hidden="true" />
      <Container className="relative">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <SectionHeading
              tone="light"
              align="start"
              eyebrow="تواصل معنا"
              title="اسأل قبل أن تطلب"
              description="اختر القناة التي تناسبك. رقم المكالمات ورقم الواتساب مختلفان، وكل واحد مخصص لغرضه."
            />
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to={PATHS.requestService}>
                <Button size="md">اطلب خدمة</Button>
              </Link>
              <Link to={PATHS.contact}>
                <Button variant="ghostLight" size="md">
                  صفحة التواصل
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
            {callLink ? (
              <a
                href={callLink}
                className="rounded-3xl border border-white/12 bg-white/[0.05] p-5 transition-colors hover:border-gold-300/50"
              >
                <span className="grid size-10 place-items-center rounded-2xl bg-gold-500/12 text-gold-300">
                  <Icon name="phone" className="size-5" />
                </span>
                <p className="mt-4 text-xs text-navy-100/60">مكالمات هاتفية</p>
                <p dir="ltr" className="mt-1 text-lg font-semibold text-white">
                  {displayNumber(settings.phone_calls)}
                </p>
              </a>
            ) : null}

            {waLink ? (
              <a
                href={waLink}
                target="_blank"
                rel="noreferrer"
                className="rounded-3xl border border-emerald-400/25 bg-emerald-400/[0.07] p-5 transition-colors hover:border-emerald-300/60"
              >
                <span className="grid size-10 place-items-center rounded-2xl bg-emerald-400/15 text-emerald-200">
                  <Icon name="whatsapp" className="size-5" />
                </span>
                <p className="mt-4 text-xs text-emerald-100/60">واتساب فقط</p>
                <p dir="ltr" className="mt-1 text-lg font-semibold text-white">
                  {displayNumber(settings.phone_whatsapp)}
                </p>
              </a>
            ) : null}

            {settings.email ? (
              <a
                href={`mailto:${settings.email}`}
                className="rounded-3xl border border-white/12 bg-white/[0.05] p-5 transition-colors hover:border-gold-300/50"
              >
                <span className="grid size-10 place-items-center rounded-2xl bg-gold-500/12 text-gold-300">
                  <Icon name="mail" className="size-5" />
                </span>
                <p className="mt-4 text-xs text-navy-100/60">البريد الإلكتروني</p>
                <p dir="ltr" className="mt-1 break-all text-[13px] font-semibold leading-snug tracking-tight text-white">
                  {settings.email}
                </p>
              </a>
            ) : null}

            <div className="rounded-3xl border border-white/12 bg-white/[0.05] p-5">
              <span className="grid size-10 place-items-center rounded-2xl bg-gold-500/12 text-gold-300">
                <Icon name="clock" className="size-5" />
              </span>
              <p className="mt-4 text-xs text-navy-100/60">مواعيد العمل</p>
              <p className="mt-1 text-sm font-semibold text-white">
                {settings.working_hours || 'تُعلن بعد اعتمادها'}
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
