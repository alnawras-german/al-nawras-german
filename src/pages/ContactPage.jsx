import { useState } from 'react'
import { Link } from 'react-router-dom'
import Container from '@/components/ui/Container'
import PageHeader from '@/components/ui/PageHeader'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import FormField, { FORM_CONTROL_CLASS } from '@/components/ui/FormField'
import { PATHS } from '@/routes/paths'
import { useSeo } from '@/lib/seo'
import { useSettings } from '@/hooks/useSettings'
import { validateContactMessage } from '@/lib/validation'
import { sendContactMessage } from '@/services/messagesService'
import { displayNumber, telHref, whatsappHref } from '@/utils/contact'

const EMPTY = { name: '', phone: '', email: '', subject: '', message: '' }

export default function ContactPage() {
  const { settings } = useSettings()
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('idle')
  const [message, setMessage] = useState('')

  useSeo({
    title: 'تواصل معنا',
    description: 'بيانات التواصل مع الشركة، ونموذج لإرسال رسالة مباشرة.',
    path: PATHS.contact,
  })

  const callLink = telHref(settings.phone_calls)
  const waLink = whatsappHref(settings.phone_whatsapp, 'السلام عليكم، أرغب في الاستفسار عن خدمة إبادة')

  const setField = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const result = validateContactMessage(values)
    setErrors(result.errors)
    if (!result.valid) return

    setState('sending')
    const sent = await sendContactMessage(result.value)
    if (sent.ok) {
      setState('sent')
      setValues(EMPTY)
      setMessage('')
    } else {
      setState('error')
      setMessage(sent.message)
    }
  }

  return (
    <>
      <PageHeader
        title="تواصل معنا"
        description="اختر القناة المناسبة لك، أو أرسل رسالة من النموذج وسنرد عليك."
        breadcrumb={[{ label: 'تواصل معنا' }]}
      />

      <section className="bg-sand-50 py-14 sm:py-18">
        <Container className="grid gap-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <h2 className="text-lg font-bold text-navy-900">بيانات التواصل</h2>
            <div className="mt-5 space-y-3">
              {callLink ? (
                <a
                  href={callLink}
                  className="flex items-center gap-4 rounded-2xl border border-navy-100 bg-white p-4 transition-colors hover:border-gold-300"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-gold-500/12 text-gold-700">
                    <Icon name="phone" className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs text-navy-500">مكالمات هاتفية فقط</span>
                    <span dir="ltr" className="block text-sm font-semibold text-navy-900">
                      {displayNumber(settings.phone_calls)}
                    </span>
                  </span>
                </a>
              ) : null}

              {waLink ? (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 transition-colors hover:border-emerald-300"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-emerald-500/15 text-emerald-700">
                    <Icon name="whatsapp" className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs text-emerald-800/70">واتساب فقط</span>
                    <span dir="ltr" className="block text-sm font-semibold text-navy-900">
                      {displayNumber(settings.phone_whatsapp)}
                    </span>
                  </span>
                </a>
              ) : null}

              {settings.email ? (
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-4 rounded-2xl border border-navy-100 bg-white p-4 transition-colors hover:border-gold-300"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-gold-500/12 text-gold-700">
                    <Icon name="mail" className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs text-navy-500">البريد الإلكتروني</span>
                    <span dir="ltr" className="block truncate text-sm font-semibold text-navy-900">
                      {settings.email}
                    </span>
                  </span>
                </a>
              ) : null}

              {settings.working_hours ? (
                <div className="flex items-center gap-4 rounded-2xl border border-navy-100 bg-white p-4">
                  <span className="grid size-10 place-items-center rounded-xl bg-gold-500/12 text-gold-700">
                    <Icon name="clock" className="size-5" />
                  </span>
                  <span>
                    <span className="block text-xs text-navy-500">مواعيد العمل</span>
                    <span className="block text-sm font-semibold text-navy-900">{settings.working_hours}</span>
                  </span>
                </div>
              ) : null}

              {settings.address ? (
                <div className="flex items-center gap-4 rounded-2xl border border-navy-100 bg-white p-4">
                  <span className="grid size-10 place-items-center rounded-xl bg-gold-500/12 text-gold-700">
                    <Icon name="pin" className="size-5" />
                  </span>
                  <span>
                    <span className="block text-xs text-navy-500">العنوان</span>
                    <span className="block text-sm font-semibold text-navy-900">{settings.address}</span>
                  </span>
                </div>
              ) : null}
            </div>

            <div className="mt-6 rounded-2xl border border-dashed border-navy-200 p-4 text-xs leading-relaxed text-navy-500">
              لا يوجد عنوان فرع منشور حتى الآن. التغطية تُعرض في صفحة{' '}
              <Link to={PATHS.coverage} className="font-semibold text-navy-800 underline-offset-4 hover:underline">
                مناطق التغطية
              </Link>
              .
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-card sm:p-8">
              <h2 className="text-lg font-bold text-navy-900">أرسل رسالة</h2>
              <p className="mt-2 text-sm text-navy-600">
                اكتب رسالتك وسنرد عليك على رقم الهاتف أو البريد الذي تدخله.
              </p>

              {state === 'sent' ? (
                <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <Icon name="check" className="size-5" />
                    <p className="text-sm font-semibold">تم إرسال رسالتك</p>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-emerald-900/70">
                    وصلت رسالتك إلى الشركة. لو احتجت متابعة عاجلة، استخدم رقم المكالمات أو الواتساب.
                  </p>
                  <button
                    type="button"
                    onClick={() => setState('idle')}
                    className="mt-4 rounded-full border border-emerald-300 px-4 py-1.5 text-xs text-emerald-800 transition-colors hover:bg-emerald-100"
                  >
                    إرسال رسالة أخرى
                  </button>
                </div>
              ) : (
                <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField id="name" label="الاسم" error={errors.name} required>
                      <input
                        id="name"
                        name="name"
                        className={FORM_CONTROL_CLASS}
                        value={values.name}
                        onChange={setField('name')}
                        placeholder="اسمك"
                        autoComplete="name"
                      />
                    </FormField>

                    <FormField id="phone" label="رقم الهاتف" error={errors.phone} required>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        dir="ltr"
                        className={FORM_CONTROL_CLASS}
                        value={values.phone}
                        onChange={setField('phone')}
                        placeholder="01012345678"
                        autoComplete="tel"
                      />
                    </FormField>

                    <FormField id="email" label="البريد الإلكتروني (اختياري)" error={errors.email}>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        dir="ltr"
                        className={FORM_CONTROL_CLASS}
                        value={values.email}
                        onChange={setField('email')}
                        placeholder="name@example.com"
                        autoComplete="email"
                      />
                    </FormField>

                    <FormField id="subject" label="الموضوع (اختياري)" error={errors.subject}>
                      <input
                        id="subject"
                        name="subject"
                        className={FORM_CONTROL_CLASS}
                        value={values.subject}
                        onChange={setField('subject')}
                        placeholder="استفسار عن خدمة"
                      />
                    </FormField>
                  </div>

                  <FormField id="message" label="الرسالة" error={errors.message} required>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      className={FORM_CONTROL_CLASS}
                      value={values.message}
                      onChange={setField('message')}
                      placeholder="اكتب رسالتك بالتفصيل"
                    />
                  </FormField>

                  {state === 'error' && message ? (
                    <p className="rounded-xl bg-red-50 px-4 py-3 text-xs text-red-700">{message}</p>
                  ) : null}

                  <Button type="submit" size="lg" disabled={state === 'sending'}>
                    {state === 'sending' ? 'جارٍ الإرسال…' : 'إرسال الرسالة'}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
