import Hero from '@/components/sections/Hero'
import Scope from '@/components/sections/Scope'
import About from '@/components/sections/About'
import WhyUs from '@/components/sections/WhyUs'
import Coverage from '@/components/sections/Coverage'
import Process from '@/components/sections/Process'
import ArticlesPreview from '@/components/sections/ArticlesPreview'
import ContactInfo from '@/components/sections/ContactInfo'
import Reveal from '@/components/ui/Reveal'
import { useSeo } from '@/lib/seo'
import { useSettings } from '@/hooks/useSettings'
import { PATHS } from '@/routes/paths'

export default function HomePage() {
  const { settings } = useSettings()

  useSeo({
    title: '',
    description: settings.seo_description || '',
    path: PATHS.home,
  })

  // أقسام الصفحة الرئيسية يتحكم فيها المدير من الإعدادات
  const show = {
    services: settings.show_services !== false,
    whyUs: settings.show_why_us !== false,
    coverage: settings.show_coverage !== false,
    articles: settings.show_articles !== false,
  }

  return (
    <>
      <Hero />
      {show.services ? (
        <Reveal>
          <Scope limit={settings.featured_services_limit || 6} />
        </Reveal>
      ) : null}
      <Reveal>
        <About />
      </Reveal>
      {show.whyUs ? (
        <Reveal>
          <WhyUs />
        </Reveal>
      ) : null}
      {show.coverage ? (
        <Reveal>
          <Coverage />
        </Reveal>
      ) : null}
      <Reveal>
        <Process />
      </Reveal>
      {show.articles ? (
        <Reveal>
          <ArticlesPreview />
        </Reveal>
      ) : null}
      <Reveal>
        <ContactInfo />
      </Reveal>
    </>
  )
}
