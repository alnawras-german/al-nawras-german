import Container from '@/components/ui/Container'
import SectionHeading from '@/components/ui/SectionHeading'
import Icon from '@/components/ui/Icon'

const REASONS = [
  {
    icon: 'clipboard',
    title: 'خطوات معلنة',
    text: 'تعرف ما سيحدث في كل مرحلة: المعاينة، الخطة، التنفيذ، ثم المتابعة.',
  },
  {
    icon: 'shield',
    title: 'تنفيذ داخل المكان',
    text: 'نعمل في المنازل والمنشآت، ونراعي خصوصية المكان وسكانه.',
  },
  {
    icon: 'spray',
    title: 'حسب نوع الإصابة',
    text: 'الخطة تُبنى على نوع الحشرة أو القارض وحجم الإصابة، لا على قالب واحد للجميع.',
  },
  {
    icon: 'clock',
    title: 'موعد نحترمه',
    text: 'نحدد موعد الزيارة مسبقًا ونبلّغك بأي تغيير قبل وقته.',
  },
  {
    icon: 'whatsapp',
    title: 'قناة تواصل تناسبك',
    text: 'اتصال هاتفي أو واتساب — تختار أنت القناة عند إرسال الطلب.',
  },
  {
    icon: 'check',
    title: 'متابعة النتيجة',
    text: 'لا تنتهي الخدمة عند التنفيذ؛ نتابع للتأكد من اختفاء الإصابة.',
  },
]

/** لماذا نحن — مبادئ عمل معلنة بلا أرقام أو شهادات غير موثّقة. */
export default function WhyUs() {
  return (
    <section className="relative overflow-hidden bg-navy-950 py-16 text-sand-50 sm:py-20">
      <div className="pattern-grid absolute inset-0 opacity-25" aria-hidden="true" />
      <Container className="relative">
        <SectionHeading
          tone="light"
          eyebrow="لماذا النورس"
          title="طريقة عمل واضحة من أول اتصال"
          description="لا نَعِد بما لا نستطيع تنفيذه. هذه مبادئ نلتزم بها في كل طلب."
        />

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {REASONS.map((reason) => (
            <div
              key={reason.title}
              className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 transition-colors hover:border-gold-300/40 hover:bg-white/[0.06]"
            >
              <span className="grid size-10 place-items-center rounded-2xl border border-gold-300/30 bg-gold-500/10 text-gold-300">
                <Icon name={reason.icon} className="size-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-white">{reason.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-navy-100/65">{reason.text}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}
