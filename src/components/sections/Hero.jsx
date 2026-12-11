import { Link } from 'react-router-dom'
import Container from '@/components/ui/Container'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import { PATHS } from '@/routes/paths'
import { useSettings } from '@/hooks/useSettings'
import { telHref, whatsappHref, displayNumber } from '@/utils/contact'
import { publicImageUrl } from '@/services/storageService'
import heroFallback from '@/assets/hero/hero-apartment.webp'

export default function Hero() {
  const { settings } = useSettings()

  const heroImage = publicImageUrl(settings.hero_image_path) || heroFallback

  const callLink = telHref(settings.phone_calls)
  const waLink = whatsappHref(settings.phone_whatsapp, 'السلام عليكم، أرغب في الاستفسار عن خدمة إبادة')

  return (
    <section className="relative overflow-hidden bg-navy-950 pb-20 pt-28 text-sand-50 sm:pt-32 lg:pb-28 lg:pt-36">
      <div className="pattern-grid absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="absolute -top-40 end-[-10%] size-[34rem] rounded-full bg-gold-500/10 blur-3xl" aria-hidden="true" />
      <div className="absolute bottom-[-18rem] start-[-12%] size-[32rem] rounded-full bg-navy-500/25 blur-3xl" aria-hidden="true" />

      <Container className="relative grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-medium tracking-wide text-gold-200 sm:text-xs">
            <span className="size-1.5 rounded-full bg-gold-400" />
            {settings.company_name}
          </span>

          <h1 className="mt-6 text-[2rem] leading-[1.25] text-white sm:text-4xl lg:text-[3.3rem] lg:leading-[1.2]">
            {settings.hero_title || settings.tagline}
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-navy-100/75 sm:text-lg sm:leading-relaxed">
            {settings.hero_subtitle || settings.tagline}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link to={PATHS.requestService}>
              <Button size="lg">
                {settings.hero_cta_label || 'اطلب خدمة'}
                <Icon name="arrow" className="size-4" />
              </Button>
            </Link>
            <Link to={PATHS.services}>
              <Button variant="ghostLight" size="lg">
                خدماتنا
              </Button>
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-navy-100/70 sm:text-xs">
            {['ضمان ٥ سنوات', 'استجابة خلال ٢٤ ساعة', 'مواد معتمدة'].map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <Icon name="check" className="size-3.5 text-gold-400" />
                {item}
              </li>
            ))}
          </ul>

          {(callLink || waLink) && (
            <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
              {callLink ? (
                <a
                  href={callLink}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-sand-100 transition-colors hover:border-gold-300/60 hover:text-white"
                >
                  <Icon name="phone" className="size-4 text-gold-300" />
                  <span className="text-navy-100/60">اتصال</span>
                  <span dir="ltr" className="font-semibold tracking-wide">
                    {displayNumber(settings.phone_calls)}
                  </span>
                </a>
              ) : null}
              {waLink ? (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-xs text-emerald-100 transition-colors hover:border-emerald-300/60 hover:text-white"
                >
                  <Icon name="whatsapp" className="size-4" />
                  <span className="text-emerald-100/70">واتساب</span>
                  <span dir="ltr" className="font-semibold tracking-wide">
                    {displayNumber(settings.phone_whatsapp)}
                  </span>
                </a>
              ) : null}
            </div>
          )}
        </div>

        <div className="relative hidden lg:col-span-5 lg:block">
          {heroImage ? (
            <figure className="relative overflow-hidden rounded-[2rem] border border-white/10 shadow-[0_30px_70px_-40px_rgba(0,0,0,0.9)]">
              <img
                src={heroImage}
                alt="فني يستخدم أداة رش احترافية داخل شقة سكنية"
                className="aspect-[4/3] w-full object-cover"
                width="1200"
                height="900"
                fetchPriority="high"
              />
              <figcaption className="absolute bottom-3 start-3 rounded-full bg-navy-950/75 px-3 py-1 text-[10px] text-navy-100/85 backdrop-blur">
                صورة توضيحية
              </figcaption>
            </figure>
          ) : (
            <ProtectionVisual />
          )}
        </div>
      </Container>
    </section>
  )
}

/** شكل هندسي مجرد يعبّر عن الحماية — ليس شعارًا للشركة. */
function ProtectionVisual() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-md">
      <svg viewBox="0 0 400 400" className="size-full" aria-hidden="true">
        <defs>
          <linearGradient id="goldArc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e9cb74" />
            <stop offset="100%" stopColor="#a8871b" />
          </linearGradient>
          <radialGradient id="coreGlow" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#c9a227" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#c9a227" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="200" cy="200" r="190" fill="url(#coreGlow)" />
        <circle cx="200" cy="200" r="150" fill="none" stroke="#ffffff" strokeOpacity="0.09" />
        <circle cx="200" cy="200" r="112" fill="none" stroke="#ffffff" strokeOpacity="0.12" />
        <circle cx="200" cy="200" r="74" fill="none" stroke="#ffffff" strokeOpacity="0.16" />

        <circle
          cx="200"
          cy="200"
          r="150"
          fill="none"
          stroke="url(#goldArc)"
          strokeWidth="2.5"
          strokeDasharray="150 792"
          strokeLinecap="round"
          transform="rotate(-40 200 200)"
        />
        <circle
          cx="200"
          cy="200"
          r="112"
          fill="none"
          stroke="url(#goldArc)"
          strokeWidth="2"
          strokeDasharray="70 634"
          strokeLinecap="round"
          transform="rotate(140 200 200)"
        />

        <g stroke="#c9a227" strokeOpacity="0.5" strokeWidth="1.5">
          <circle cx="200" cy="50" r="4" fill="#0d1b2c" />
          <circle cx="350" cy="200" r="4" fill="#0d1b2c" />
          <circle cx="200" cy="350" r="4" fill="#0d1b2c" />
          <circle cx="50" cy="200" r="4" fill="#0d1b2c" />
        </g>

        <g transform="translate(200 200)">
          <path
            d="M0 -54 46 -34v34c0 27-19 44-46 54-27-10-46-27-46-54v-34L0-54Z"
            fill="#0d1b2c"
            stroke="url(#goldArc)"
            strokeWidth="2.5"
          />
          <path
            d="m-18 2 13 13 24-27"
            fill="none"
            stroke="#e9cb74"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  )
}
