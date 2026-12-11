import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Container from '@/components/ui/Container'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import { isSupabaseConfigured } from '@/lib/supabase'
import { CONTACT_METHODS, EGYPT_GOVERNORATES, normalizePhone, validateServiceRequest } from '@/lib/validation'
import { fetchActiveServices } from '@/services/servicesService'
import { submitServiceRequest } from '@/services/requestsService'
import { PATHS } from '@/routes/paths'
import { cn } from '@/utils/cn'

const EMPTY_FORM = {
  customer_name: '',
  phone: '',
  governorate: '',
  city: '',
  service_id: '',
  problem_description: '',
  preferred_contact_method: 'phone',
}

const inputClass = (hasError) =>
  cn(
    'w-full rounded-2xl border bg-white px-4 py-3 text-sm text-navy-900 shadow-sm outline-none transition-colors',
    'placeholder:text-navy-400 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/25',
    hasError ? 'border-red-400' : 'border-navy-200',
  )

function Field({ id, label, error, hint, children, required = true }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-navy-900">
        {label}
        {required ? <span className="text-gold-600"> *</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-navy-700/60">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export default function RequestServicePage() {
  const [services, setServices] = useState([])
  const [servicesState, setServicesState] = useState(isSupabaseConfigured ? 'loading' : 'offline')
  const [servicesMessage, setServicesMessage] = useState('')
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [success, setSuccess] = useState(null)
  const inFlight = useRef(false)

  const loadServices = async () => {
    setServicesState('loading')
    const result = await fetchActiveServices()
    if (result.ok) {
      setServices(result.services)
      setServicesState('ready')
      setServicesMessage('')
      return
    }
    setServices([])
    setServicesState('error')
    setServicesMessage(result.message ?? '')
  }

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let active = true
    fetchActiveServices()
      .then((result) => {
        if (!active) return
        if (result.ok) {
          setServices(result.services)
          setServicesState('ready')
        } else {
          setServicesState('error')
          setServicesMessage(result.message ?? '')
        }
      })
      .catch(() => {
        if (!active) return
        setServicesState('error')
        setServicesMessage('تعذّر تحميل الخدمات. حاول تحديث الصفحة.')
      })
    return () => {
      active = false
    }
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => {
      if (!previous[name]) return previous
      const next = { ...previous }
      delete next[name]
      return next
    })
    setSubmitError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (inFlight.current) return

    const result = validateServiceRequest(values)
    setErrors(result.errors)

    if (!result.valid) {
      const firstInvalid = Object.keys(result.errors)[0]
      document.getElementById(firstInvalid)?.focus()
      return
    }

    inFlight.current = true
    setSubmitting(true)
    setSubmitError('')

    const response = await submitServiceRequest(result.value)

    inFlight.current = false
    setSubmitting(false)

    if (!response.ok) {
      setSubmitError(response.message ?? 'تعذّر إرسال الطلب.')
      return
    }

    setSuccess({
      reference: response.reference,
      phone: result.value.phone,
      method: result.value.preferred_contact_method,
    })
    setValues(EMPTY_FORM)
    setErrors({})
  }

  if (success) {
    return (
      <section className="bg-sand-50 pb-20 pt-28 sm:pt-32">
        <Container className="max-w-2xl">
          <div className="rounded-[2rem] border border-emerald-500/20 bg-white p-8 text-center shadow-card sm:p-10">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600">
              <Icon name="check" className="size-7" strokeWidth={2} />
            </span>
            <h1 className="mt-6 text-2xl text-navy-900 sm:text-3xl">تم إرسال طلبك</h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-navy-700/75">
              وصل طلبك إلى الشركة وسنتواصل معك على الرقم الذي أدخلته.
            </p>

            <dl className="mx-auto mt-8 grid max-w-sm gap-3 text-start">
              <div className="flex items-center justify-between rounded-2xl bg-sand-100 px-4 py-3">
                <dt className="text-xs text-navy-700/70">رقم الطلب</dt>
                <dd className="font-display text-sm font-bold tracking-wider text-navy-900">
                  {success.reference}
                </dd>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-sand-100 px-4 py-3">
                <dt className="text-xs text-navy-700/70">رقم الهاتف</dt>
                <dd dir="ltr" className="text-sm text-navy-900">
                  {success.phone}
                </dd>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-sand-100 px-4 py-3">
                <dt className="text-xs text-navy-700/70">وسيلة التواصل</dt>
                <dd className="text-sm text-navy-900">
                  {CONTACT_METHODS.find((method) => method.value === success.method)?.label ?? '—'}
                </dd>
              </div>
            </dl>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Button size="md" onClick={() => setSuccess(null)}>
                إرسال طلب آخر
              </Button>
              <Link to={PATHS.home}>
                <Button variant="outline" size="md">
                  العودة للرئيسية
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>
    )
  }

  return (
    <>
      <section className="relative overflow-hidden bg-navy-950 pb-16 pt-28 text-sand-50 sm:pb-20 sm:pt-32">
        <div className="pattern-grid absolute inset-0 opacity-30" aria-hidden="true" />
        <div
          className="absolute -top-32 end-[-8%] size-80 rounded-full bg-gold-500/10 blur-3xl"
          aria-hidden="true"
        />
        <Container className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] tracking-wide text-gold-200">
            <span className="size-1.5 rounded-full bg-gold-400" />
            طلب خدمة
          </span>
          <h1 className="mt-5 max-w-2xl text-2xl leading-snug text-white sm:text-3xl lg:text-[2.6rem]">
            اطلب خدمة من شركة النورس الألمانية
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-navy-100/70 sm:text-base">
            املأ البيانات التالية وسنتواصل معك على الرقم الذي تدخله لمناقشة التفاصيل.
          </p>
        </Container>
      </section>

      <section className="bg-sand-50 pb-20 pt-12 sm:pb-24">
        <Container className="max-w-3xl">
          {servicesState === 'offline' ? (
            <div className="rounded-3xl border border-dashed border-navy-300 bg-white p-8 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-sand-100 text-navy-600">
                <Icon name="clock" className="size-5" />
              </span>
              <h2 className="mt-4 text-lg text-navy-900">استقبال الطلبات غير متاح الآن</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-navy-700/70">
                لم يتم ربط قاعدة البيانات بعد، لذلك لا يمكن إرسال طلب في الوقت الحالي. سيعمل النموذج
                فور إتمام الإعداد.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-[2rem] border border-navy-900/10 bg-white p-6 shadow-card sm:p-9"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="customer_name" label="الاسم بالكامل" error={errors.customer_name}>
                  <input
                    id="customer_name"
                    name="customer_name"
                    type="text"
                    autoComplete="name"
                    value={values.customer_name}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.customer_name)}
                    aria-describedby={errors.customer_name ? 'customer_name-error' : undefined}
                    className={inputClass(errors.customer_name)}
                    placeholder="مثال: محمد أحمد"
                  />
                </Field>

                <Field
                  id="phone"
                  label="رقم الهاتف"
                  error={errors.phone}
                  hint="رقم موبايل أو أرضي، مثال 01012345678"
                >
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                    value={values.phone}
                    onChange={handleChange}
                    onBlur={() =>
                      setValues((previous) => ({ ...previous, phone: normalizePhone(previous.phone) }))
                    }
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'phone-error' : 'phone-hint'}
                    className={inputClass(errors.phone)}
                    placeholder="01012345678"
                  />
                </Field>

                <Field id="governorate" label="المحافظة" error={errors.governorate}>
                  <select
                    id="governorate"
                    name="governorate"
                    value={values.governorate}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.governorate)}
                    aria-describedby={errors.governorate ? 'governorate-error' : undefined}
                    className={inputClass(errors.governorate)}
                  >
                    <option value="">اختر المحافظة</option>
                    {EGYPT_GOVERNORATES.map((governorate) => (
                      <option key={governorate} value={governorate}>
                        {governorate}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field id="city" label="المدينة أو المنطقة" error={errors.city}>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    value={values.city}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={errors.city ? 'city-error' : undefined}
                    className={inputClass(errors.city)}
                    placeholder="مثال: المنيا"
                  />
                </Field>

                <Field id="service_id" label="الخدمة المطلوبة" error={errors.service_id}>
                  <select
                    id="service_id"
                    name="service_id"
                    value={values.service_id}
                    onChange={handleChange}
                    disabled={servicesState !== 'ready'}
                    aria-invalid={Boolean(errors.service_id)}
                    aria-describedby={errors.service_id ? 'service_id-error' : undefined}
                    className={inputClass(errors.service_id)}
                  >
                    <option value="">
                      {servicesState === 'loading' ? 'جارٍ تحميل الخدمات…' : 'اختر الخدمة'}
                    </option>
                    {services.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name}
                      </option>
                    ))}
                  </select>
                </Field>

                <div className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-navy-900">
                    وسيلة التواصل المفضلة<span className="text-gold-600"> *</span>
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="وسيلة التواصل المفضلة"
                    aria-describedby={
                      errors.preferred_contact_method ? 'preferred_contact_method-error' : undefined
                    }
                    className="flex gap-2"
                  >
                    {CONTACT_METHODS.map((method) => {
                      const selected = values.preferred_contact_method === method.value
                      return (
                        <button
                          key={method.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() =>
                            setValues((previous) => ({
                              ...previous,
                              preferred_contact_method: method.value,
                            }))
                          }
                          className={cn(
                            'inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm transition-colors',
                            selected
                              ? 'border-gold-400 bg-gold-400/10 font-medium text-navy-900'
                              : 'border-navy-200 bg-white text-navy-700 hover:border-gold-300',
                          )}
                        >
                          <Icon name={method.value === 'whatsapp' ? 'whatsapp' : 'phone'} className="size-4" />
                          {method.label}
                        </button>
                      )
                    })}
                  </div>
                  {errors.preferred_contact_method ? (
                    <p id="preferred_contact_method-error" role="alert" className="text-xs text-red-600">
                      {errors.preferred_contact_method}
                    </p>
                  ) : null}
                </div>

                <div className="sm:col-span-2">
                  <Field
                    id="problem_description"
                    label="وصف المشكلة"
                    error={errors.problem_description}
                    hint="اذكر نوع المشكلة ومكانها ومدى انتشارها."
                  >
                    <textarea
                      id="problem_description"
                      name="problem_description"
                      rows={5}
                      value={values.problem_description}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.problem_description)}
                      aria-describedby={
                        errors.problem_description ? 'problem_description-error' : 'problem_description-hint'
                      }
                      className={cn(inputClass(errors.problem_description), 'resize-y leading-relaxed')}
                      placeholder="مثال: نمل في المطبخ منذ أسبوع، يظهر بكثرة قرب الحوض."
                    />
                  </Field>
                </div>
              </div>

              {servicesState === 'error' ? (
                <div
                  role="alert"
                  className="mt-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span>{servicesMessage || 'تعذّر تحميل قائمة الخدمات.'}</span>
                  <button
                    type="button"
                    onClick={loadServices}
                    className="self-start rounded-full border border-red-300 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-100 sm:self-auto"
                  >
                    إعادة المحاولة
                  </button>
                </div>
              ) : null}

              {submitError ? (
                <div
                  role="alert"
                  className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {submitError}
                </div>
              ) : null}

              <div className="mt-8 flex flex-col-reverse items-stretch gap-3 border-t border-navy-900/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-relaxed text-navy-700/60">
                  بإرسال الطلب أنت توافق على استخدام رقم الهاتف للتواصل بشأن هذا الطلب فقط.
                </p>
                <Button type="submit" size="lg" disabled={submitting || servicesState !== 'ready'}>
                  {submitting ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-navy-950/30 border-t-navy-950" />
                      جارٍ الإرسال…
                    </>
                  ) : (
                    'إرسال الطلب'
                  )}
                </Button>
              </div>
            </form>
          )}
        </Container>
      </section>
    </>
  )
}
