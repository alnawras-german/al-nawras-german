import { Link } from 'react-router-dom'
import Container from '@/components/ui/Container'
import SectionHeading from '@/components/ui/SectionHeading'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import { PATHS, SECTION_IDS } from '@/routes/paths'
import { useSettings } from '@/hooks/useSettings'

/** نبذة عن الشركة في الصفحة الرئيسية. */
export default function About() {
  const { settings } = useSettings()

  return (
    <section id={SECTION_IDS.about} className="relative overflow-hidden bg-white py-16 sm:py-20">
      <Container className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionHeading
            align="start"
            eyebrow="عن الشركة"
            title={settings.company_name}
            description={settings.about_intro || settings.tagline}
          />
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to={PATHS.about}>
              <Button variant="outline" size="md">
                اقرأ عن الشركة
                <Icon name="arrow" className="size-4" />
              </Button>
            </Link>
            <Link to={PATHS.requestService}>
              <Button size="md">اطلب خدمة</Button>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { icon: 'shield', title: 'معاينة قبل التنفيذ', text: 'نعرف نوع الإصابة وحجمها قبل اختيار الخطة.' },
              { icon: 'check', title: 'متابعة بعد التنفيذ', text: 'زيارة متابعة للتأكد من النتيجة.' },
              { icon: 'clock', title: 'مواعيد واضحة', text: 'نحدد موعد الزيارة ونلتزم به.' },
              { icon: 'phone', title: 'تواصل مباشر', text: 'رقم للمكالمات ورقم للواتساب، كلاهما منشور.' },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-navy-100 bg-sand-50 p-4">
                <span className="grid size-9 place-items-center rounded-xl bg-gold-500/12 text-gold-700">
                  <Icon name={item.icon} className="size-4" />
                </span>
                <p className="mt-3 text-sm font-semibold text-navy-900">{item.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-navy-600">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
