import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Container from '@/components/ui/Container'
import SectionHeading from '@/components/ui/SectionHeading'
import ServiceCard from '@/components/ui/ServiceCard'
import LoadingBlock from '@/components/ui/LoadingBlock'
import EmptyState from '@/components/ui/EmptyState'
import Icon from '@/components/ui/Icon'
import { PATHS, SECTION_IDS } from '@/routes/paths'
import { fetchActiveServices } from '@/services/servicesService'

/** الخدمات الرئيسية في الصفحة الرئيسية. */
export default function Scope({ limit = 6 }) {
  const [services, setServices] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let active = true
    ;(async () => {
      const result = await fetchActiveServices()
      if (!active) return
      setServices((result.services ?? []).slice(0, limit))
      setStatus(result.ok ? 'ready' : 'error')
    })()
    return () => {
      active = false
    }
  }, [limit])

  return (
    <section id={SECTION_IDS.scope} className="bg-sand-50 py-16 sm:py-20">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            align="start"
            eyebrow="نطاق العمل"
            title="خدمات الإبادة التي نقدمها"
            description="كل خدمة لها صفحة تفصيلية، ويمكنك طلبها مباشرة من الموقع."
          />
          <Link
            to={PATHS.services}
            className="inline-flex items-center gap-2 text-sm font-semibold text-navy-800 transition-colors hover:text-gold-700"
          >
            كل الخدمات
            <Icon name="arrow" className="size-4" />
          </Link>
        </div>

        <div className="mt-10">
          {status === 'loading' ? <LoadingBlock rows={2} /> : null}
          {status === 'error' ? (
            <EmptyState title="تعذّر تحميل الخدمات" description="حدّث الصفحة للمحاولة مرة أخرى." />
          ) : null}
          {status === 'ready' && services.length === 0 ? (
            <EmptyState title="لا توجد خدمات منشورة بعد" description="تُضاف الخدمات من لوحة التحكم." />
          ) : null}
          {services.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {services.slice(0, 6).map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  )
}
