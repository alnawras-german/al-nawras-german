import { useEffect, useState } from 'react'
import Container from '@/components/ui/Container'
import PageHeader from '@/components/ui/PageHeader'
import ServiceCard from '@/components/ui/ServiceCard'
import LoadingBlock from '@/components/ui/LoadingBlock'
import EmptyState from '@/components/ui/EmptyState'
import { PATHS } from '@/routes/paths'
import { useSeo } from '@/lib/seo'
import { fetchActiveServices } from '@/services/servicesService'

export default function ServicesPage() {
  const [services, setServices] = useState([])
  const [status, setStatus] = useState('loading')

  useSeo({
    title: 'خدماتنا',
    description: 'خدمات إبادة الحشرات والقوارض التي تقدمها الشركة، مع تفاصيل كل خدمة وطلب مباشر.',
    path: PATHS.services,
  })

  useEffect(() => {
    let active = true
    ;(async () => {
      const result = await fetchActiveServices()
      if (!active) return
      setServices(result.services ?? [])
      setStatus(result.ok ? 'ready' : 'error')
    })()
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <PageHeader
        title="خدماتنا"
        description="اختر الخدمة التي تحتاجها لعرض تفاصيلها أو طلبها مباشرة."
        breadcrumb={[{ label: 'خدماتنا' }]}
      />

      <section className="bg-sand-50 py-14 sm:py-18">
        <Container>
          {status === 'loading' ? <LoadingBlock rows={3} /> : null}
          {status === 'error' ? (
            <EmptyState title="تعذّر تحميل الخدمات" description="حدّث الصفحة للمحاولة مرة أخرى." />
          ) : null}
          {status === 'ready' && services.length === 0 ? (
            <EmptyState
              title="لا توجد خدمات منشورة حاليًا"
              description="تُضاف الخدمات وتُفعّل من لوحة التحكم، وتظهر هنا مباشرة بعد ذلك."
            />
          ) : null}
          {services.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          ) : null}
        </Container>
      </section>
    </>
  )
}
