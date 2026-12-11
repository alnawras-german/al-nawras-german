import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Container from '@/components/ui/Container'
import PageHeader from '@/components/ui/PageHeader'
import LoadingBlock from '@/components/ui/LoadingBlock'
import EmptyState from '@/components/ui/EmptyState'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import { PATHS } from '@/routes/paths'
import { useSeo } from '@/lib/seo'
import { fetchActiveCoverage } from '@/services/coverageService'

export default function CoveragePage() {
  const [areas, setAreas] = useState([])
  const [status, setStatus] = useState('loading')

  useSeo({
    title: 'مناطق التغطية',
    description: 'المحافظات والمدن التي تخدمها الشركة، كما هي مسجّلة في لوحة التحكم.',
    path: PATHS.coverage,
  })

  useEffect(() => {
    let active = true
    ;(async () => {
      const result = await fetchActiveCoverage()
      if (!active) return
      setAreas(result.areas ?? [])
      setStatus(result.ok ? 'ready' : 'error')
    })()
    return () => {
      active = false
    }
  }, [])

  const grouped = areas.reduce((all, area) => {
    const key = area.governorate
    if (!all[key]) all[key] = []
    if (area.city) all[key].push(area.city)
    return all
  }, {})

  return (
    <>
      <PageHeader
        title="مناطق التغطية"
        description="نخدم المدن والمحافظات المسجّلة هنا. إذا لم تجد منطقتك، تواصل معنا للتأكد."
        breadcrumb={[{ label: 'التغطية' }]}
      />

      <section className="bg-sand-50 py-14 sm:py-18">
        <Container>
          {status === 'loading' ? <LoadingBlock rows={3} /> : null}
          {status === 'error' ? (
            <EmptyState title="تعذّر تحميل مناطق التغطية" description="حدّث الصفحة للمحاولة مرة أخرى." />
          ) : null}
          {status === 'ready' && areas.length === 0 ? (
            <EmptyState
              icon="pin"
              title="لم تُضف مناطق التغطية بعد"
              description="تُضاف المحافظات والمدن من لوحة التحكم. حتى ذلك الحين، تواصل معنا للتأكد من تغطية منطقتك."
              action={
                <Link to={PATHS.contact} className="mt-2">
                  <Button variant="outline" size="md">
                    تواصل معنا
                  </Button>
                </Link>
              }
            />
          ) : null}

          {areas.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(grouped).map(([governorate, cities]) => (
                <article key={governorate} className="rounded-3xl border border-navy-100 bg-white p-5 shadow-card">
                  <div className="flex items-center gap-2">
                    <span className="grid size-9 place-items-center rounded-xl bg-gold-500/12 text-gold-700">
                      <Icon name="pin" className="size-4" />
                    </span>
                    <h2 className="text-base font-bold text-navy-900">{governorate}</h2>
                  </div>
                  {cities.length ? (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {cities.map((city) => (
                        <li
                          key={city}
                          className="rounded-full border border-navy-100 bg-sand-50 px-3 py-1 text-xs text-navy-700"
                        >
                          {city}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-xs text-navy-500">المحافظة بالكامل</p>
                  )}
                </article>
              ))}
            </div>
          ) : null}
        </Container>
      </section>
    </>
  )
}
