import Container from '@/components/ui/Container'
import SectionHeading from '@/components/ui/SectionHeading'

const STEPS = [
  { title: 'ترسل الطلب', text: 'تختار الخدمة، تكتب بياناتك ووصف المشكلة، وتحدد وسيلة التواصل المناسبة لك.' },
  { title: 'نتواصل معك', text: 'نراجع الطلب ونتصل بك أو نراسلك على واتساب لتأكيد التفاصيل والموعد.' },
  { title: 'معاينة المكان', text: 'نحدد نوع الإصابة وحجمها، ونشرح الخطة المناسبة قبل البدء.' },
  { title: 'التنفيذ', text: 'ينفّذ الفريق الخطة في الموعد المتفق عليه، ويشرح لك ما بعد التنفيذ.' },
  { title: 'المتابعة', text: 'نعود للاطمئنان على النتيجة، ونتعامل مع أي ملاحظة باقية.' },
]

/** كيف تعمل الخدمة — خمس خطوات. */
export default function Process() {
  return (
    <section className="bg-sand-100/60 py-16 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="كيف نعمل"
          title="من الطلب إلى المتابعة"
          description="خمس خطوات واضحة، تعرف في كل واحدة ما يحدث وما هو دورك."
        />

        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((step, index) => (
            <li key={step.title} className="relative rounded-3xl border border-navy-100 bg-white p-5 shadow-card">
              <span className="grid size-9 place-items-center rounded-full bg-navy-900 text-xs font-bold text-gold-300">
                {index + 1}
              </span>
              <h3 className="mt-4 text-sm font-bold text-navy-900">{step.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-navy-600">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}
