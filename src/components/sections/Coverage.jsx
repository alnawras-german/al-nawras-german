import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Container from '@/components/ui/Container'
import SectionHeading from '@/components/ui/SectionHeading'
import EmptyState from '@/components/ui/EmptyState'
import Icon from '@/components/ui/Icon'
import { PATHS, SECTION_IDS } from '@/routes/paths'
import { fetchActiveCoverage } from '@/services/coverageService'

/** ملخص مناطق التغطية في الصفحة الرئيسية. */
export default function Coverage() {
  const [areas, setAreas] = useState([])
  const [status, setStatus] = useState('loading')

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

  const governorates = [...new Set(areas.map((area) => area.governorate))]

  return (
    <section id={SECTION_IDS.coverage} className="bg-white py-16 sm:py-20">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            align="start"
            eyebrow="التغطية"
            title="المدن والمحافظات التي نخدمها"
            description="التغطية تُدار من لوحة التحكم، وتُعرض هنا كما هي مسجّلة."
          />
          <Link
            to={PATHS.coverage}
            className="inline-flex items-center gap-2 text-sm font-semibold text-navy-800 transition-colors hover:text-gold-700"
          >
            تفاصيل التغطية
            <Icon name="arrow" className="size-4" />
          </Link>
        </div>

        <div className="mt-10">
          {status === 'loading' ? <div className="h-24 animate-pulse rounded-3xl bg-navy-100/60" /> : null}
          {status === 'ready' && governorates.length === 0 ? (
            <EmptyState
              icon="pin"
              title="لم تُضف مناطق التغطية بعد"
              description="تُضاف المحافظات والمدن من لوحة التحكم، وتظهر هنا فورًا."
            />
          ) : null}
          {governorates.length ? (
            <div className="flex flex-wrap gap-2.5">
              {governorates.map((name) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-2 rounded-full border border-navy-100 bg-sand-50 px-4 py-2 text-sm text-navy-800"
                >
                  <Icon name="pin" className="size-4 text-gold-600" />
                  {name}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  )
}
