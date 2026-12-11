import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Container from '@/components/ui/Container'
import PageHeader from '@/components/ui/PageHeader'
import Prose from '@/components/ui/Prose'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import LoadingBlock from '@/components/ui/LoadingBlock'
import EmptyState from '@/components/ui/EmptyState'
import ServiceCard from '@/components/ui/ServiceCard'
import { PATHS } from '@/routes/paths'
import { useSeo } from '@/lib/seo'
import { fetchRelatedServices, fetchServiceBySlug } from '@/services/servicesService'
import { publicImageUrl } from '@/services/storageService'

export default function ServiceDetailsPage() {
  const { slug } = useParams()
  const [service, setService] = useState(null)
  const [related, setRelated] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let active = true
    ;(async () => {
      setStatus('loading')
      const result = await fetchServiceBySlug(slug)
      if (!active) return
      if (!result.ok) {
        setStatus('error')
        return
      }
      if (!result.service) {
        setStatus('missing')
        return
      }
      setService(result.service)
      setStatus('ready')
      const others = await fetchRelatedServices(slug, 3)
      if (active) setRelated(others.services ?? [])
    })()
    return () => {
      active = false
    }
  }, [slug])

  useSeo({
    title: service?.seo_title || service?.name || 'خدمة',
    description: service?.seo_description || service?.short_description || '',
    path: PATHS.serviceDetails(slug),
    image: service?.image_path ? publicImageUrl(service.image_path) : '',
  })

  if (status === 'loading') {
    return (
      <section className="bg-sand-50 pb-16 pt-32">
        <Container>
          <LoadingBlock rows={3} />
        </Container>
      </section>
    )
  }

  if (status === 'missing' || status === 'error') {
    return (
      <>
        <PageHeader title="الخدمة غير متاحة" breadcrumb={[{ label: 'خدماتنا', to: PATHS.services }, { label: 'غير متاحة' }]} />
        <section className="bg-sand-50 py-16">
          <Container>
            <EmptyState
              title={status === 'missing' ? 'هذه الخدمة غير موجودة أو غير مفعّلة' : 'تعذّر تحميل الخدمة'}
              description={
                status === 'missing'
                  ? 'قد يكون رابط الخدمة قديمًا. تستطيع رؤية كل الخدمات المتاحة الآن.'
                  : 'حدّث الصفحة للمحاولة مرة أخرى.'
              }
              action={
                <Link to={PATHS.services} className="mt-2">
                  <Button variant="outline" size="md">
                    كل الخدمات
                  </Button>
                </Link>
              }
            />
          </Container>
        </section>
      </>
    )
  }

  const image = publicImageUrl(service.image_path)
  const benefits = Array.isArray(service.benefits) ? service.benefits : []
  const faq = Array.isArray(service.faq) ? service.faq : []
  const body = service.full_description || service.description || service.short_description || ''

  return (
    <>
      <PageHeader
        title={service.name}
        description={service.short_description || ''}
        breadcrumb={[{ label: 'خدماتنا', to: PATHS.services }, { label: service.name }]}
      />

      <section className="bg-white py-14 sm:py-18">
        <Container className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {image ? (
              <img
                src={image}
                alt={service.name}
                className="mb-8 aspect-[16/9] w-full rounded-3xl object-cover"
              />
            ) : null}

            {body ? <Prose text={body} /> : <p className="text-sm text-navy-600">تفاصيل هذه الخدمة تُضاف قريبًا.</p>}

            {benefits.length ? (
              <section className="mt-10">
                <h2 className="text-xl font-bold text-navy-900">ماذا تشمل الخدمة</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {benefits.map((item) => (
                    <li key={item.title} className="rounded-2xl border border-navy-100 bg-sand-50 p-4">
                      <div className="flex items-center gap-2">
                        <Icon name="check" className="size-4 text-gold-600" />
                        <span className="text-sm font-semibold text-navy-900">{item.title}</span>
                      </div>
                      {item.text ? <p className="mt-1.5 text-xs leading-relaxed text-navy-600">{item.text}</p> : null}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {faq.length ? (
              <section className="mt-10">
                <h2 className="text-xl font-bold text-navy-900">أسئلة شائعة</h2>
                <div className="mt-4 divide-y divide-navy-100 overflow-hidden rounded-2xl border border-navy-100">
                  {faq.map((item) => (
                    <details key={item.q} className="group bg-white open:bg-sand-50">
                      <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-sm font-semibold text-navy-900 marker:content-none">
                        {item.q}
                        <Icon name="arrow" className="size-4 shrink-0 text-gold-600 transition-transform group-open:rotate-90" />
                      </summary>
                      <p className="px-4 pb-4 text-xs leading-relaxed text-navy-600">{item.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            ) : null}

            <div className="mt-9 rounded-3xl border border-navy-100 bg-sand-50 p-6">
              <h2 className="text-base font-bold text-navy-900">اطلب هذه الخدمة</h2>
              <p className="mt-2 text-sm leading-relaxed text-navy-600">
                املأ النموذج وسنتواصل معك لتأكيد الموعد والتفاصيل.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to={PATHS.requestService}>
                  <Button size="md">
                    اطلب خدمة
                    <Icon name="arrow" className="size-4" />
                  </Button>
                </Link>
                <Link to={PATHS.contact}>
                  <Button variant="outline" size="md">
                    تواصل معنا
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-3xl border border-navy-100 bg-sand-50 p-6">
              <h2 className="text-sm font-bold text-navy-900">خدمات أخرى</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {related.length === 0 ? (
                  <li className="text-xs text-navy-500">لا توجد خدمات أخرى منشورة الآن.</li>
                ) : null}
                {related.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={PATHS.serviceDetails(item.slug)}
                      className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-navy-800 transition-colors hover:bg-white hover:text-gold-700"
                    >
                      {item.name}
                      <Icon name="arrow" className="size-3.5 rotate-180" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </Container>
      </section>

      {related.length ? (
        <section className="bg-sand-50 py-14">
          <Container>
            <h2 className="text-lg font-bold text-navy-900">خدمات قد تهمك</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ServiceCard key={item.id} service={item} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}
    </>
  )
}
