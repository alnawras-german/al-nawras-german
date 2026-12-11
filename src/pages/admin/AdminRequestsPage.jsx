import { useEffect, useRef, useState } from 'react'
import Container from '@/components/ui/Container'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import { DATE_FILTERS, REQUEST_STATUSES, REQUESTS_PAGE_SIZE, STATUS_LABELS, STATUS_STYLES } from '@/lib/constants'
import { deleteRequest, fetchRequests, updateRequest } from '@/services/requestsService'
import { formatDateTime, shortReference } from '@/utils/format'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/utils/cn'

const CONTACT_LABELS = { phone: 'اتصال هاتفي', whatsapp: 'واتساب' }

function StatusBadge({ status }) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full border px-3 py-1 text-[11px] whitespace-nowrap',
        STATUS_STYLES[status] ?? 'border-white/15 text-navy-100/70',
      )}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  )
}

function RequestDetails({ request, canDelete, onClose, onChanged }) {
  const [status, setStatus] = useState(request.status)
  const [notes, setNotes] = useState(request.admin_notes ?? '')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState('')
  const closeRef = useRef(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const handleSave = async () => {
    if (saving) return
    setSaving(true)
    setError('')
    const result = await updateRequest(request.id, { status, admin_notes: notes })
    setSaving(false)
    if (!result.ok) {
      setError(result.message)
      return
    }
    onChanged(result.request, 'تم حفظ التغييرات.')
  }

  const handleDelete = async () => {
    if (deleting) return
    setDeleting(true)
    setError('')
    const result = await deleteRequest(request.id)
    setDeleting(false)
    if (!result.ok) {
      setError(result.message)
      return
    }
    onChanged(null, 'تم حذف الطلب.')
  }

  const rows = [
    ['الاسم', request.customer_name],
    ['الهاتف', request.phone, true],
    ['المحافظة', request.governorate],
    ['المدينة أو المنطقة', request.city],
    ['الخدمة', request.service?.name ?? 'غير محددة'],
    ['وسيلة التواصل المفضلة', CONTACT_LABELS[request.preferred_contact_method] ?? request.preferred_contact_method],
    ['تاريخ الإرسال', formatDateTime(request.created_at)],
    ['آخر تحديث', formatDateTime(request.updated_at)],
  ]

  return (
    <div className="fixed inset-0 z-70 flex items-end justify-center bg-navy-950/70 p-0 backdrop-blur-sm sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="إغلاق"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
        tabIndex={-1}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-dialog-title"
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[2rem] border border-white/10 bg-navy-950 text-sand-50 sm:rounded-[2rem]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div>
            <h2 id="request-dialog-title" className="text-lg text-white">
              طلب {shortReference(request.id)}
            </h2>
            <p className="mt-1 text-xs text-navy-100/50">{request.customer_name}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="إغلاق تفاصيل الطلب"
            className="grid size-9 place-items-center rounded-full border border-white/15 text-navy-100 transition-colors hover:border-gold-400/50 hover:text-white"
          >
            <Icon name="close" className="size-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <dl className="grid gap-3 sm:grid-cols-2">
            {rows.map(([label, value, ltr]) => (
              <div key={label} className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
                <dt className="text-[11px] text-navy-100/50">{label}</dt>
                <dd className={cn('mt-1 text-sm text-white', ltr && 'font-mono')} dir={ltr ? 'ltr' : undefined}>
                  {value || '—'}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
            <p className="text-[11px] text-navy-100/50">وصف المشكلة</p>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-sand-100">
              {request.problem_description}
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label htmlFor="request-status" className="text-xs font-medium text-sand-100">
                حالة الطلب
              </label>
              <select
                id="request-status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="w-full rounded-2xl border border-white/15 bg-navy-950/70 px-4 py-3 text-sm text-white outline-none focus:border-gold-400 focus:ring-2 focus:ring-gold-400/25"
              >
                {REQUEST_STATUSES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2 sm:col-span-2">
              <label htmlFor="request-notes" className="text-xs font-medium text-sand-100">
                ملاحظات داخلية (لا تظهر للعميل)
              </label>
              <textarea
                id="request-notes"
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                className="w-full resize-y rounded-2xl border border-white/15 bg-navy-950/70 px-4 py-3 text-sm leading-relaxed text-white outline-none focus:border-gold-400 focus:ring-2 focus:ring-gold-400/25"
                placeholder="مثال: تم الاتصال وتحديد موعد المعاينة."
              />
            </div>
          </div>

          {error ? (
            <p role="alert" className="mt-4 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-6 py-4">
          {canDelete ? (
            confirming ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-navy-100/70">تأكيد الحذف نهائيًا؟</span>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="rounded-full border border-red-400/50 bg-red-500/15 px-3 py-1.5 text-xs text-red-200 hover:bg-red-500/25 disabled:opacity-60"
                >
                  {deleting ? 'جارٍ الحذف…' : 'نعم، احذف'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-navy-100/70 hover:text-white"
                >
                  إلغاء
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-navy-100/70 transition-colors hover:border-red-400/50 hover:text-red-200"
              >
                حذف الطلب
              </button>
            )
          ) : (
            <span className="text-[11px] text-navy-100/40">حذف الطلبات متاح للمدير فقط.</span>
          )}

          <Button size="md" onClick={handleSave} disabled={saving}>
            {saving ? 'جارٍ الحفظ…' : 'حفظ التغييرات'}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function AdminRequestsPage() {
  const { isAdmin } = useAuth()
  const [status, setStatus] = useState('all')
  const [dateRange, setDateRange] = useState('all')
  const [search, setSearch] = useState('')
  const [term, setTerm] = useState('')
  const [page, setPage] = useState(1)
  const [refreshToken, setRefreshToken] = useState(0)
  const [result, setResult] = useState({ key: null, requests: [], total: 0, error: '' })
  const [selected, setSelected] = useState(null)
  const [toast, setToast] = useState('')

  const queryKey = `${status}|${term}|${dateRange}|${page}|${refreshToken}`
  const loading = result.key !== queryKey
  const requests = result.requests
  const total = result.total
  const error = result.error

  useEffect(() => {
    const timer = setTimeout(() => {
      setTerm(search.trim())
      setPage(1)
    }, 350)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    let active = true

    fetchRequests({ status, search: term, dateRange, page, pageSize: REQUESTS_PAGE_SIZE }).then((response) => {
      if (!active) return
      if (!response.ok) {
        setResult({ key: queryKey, requests: [], total: 0, error: response.message ?? '' })
        return
      }
      setResult({ key: queryKey, requests: response.requests, total: response.total, error: '' })
    })

    return () => {
      active = false
    }
  }, [queryKey, status, term, dateRange, page])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(''), 3500)
    return () => clearTimeout(timer)
  }, [toast])

  const totalPages = Math.max(1, Math.ceil(total / REQUESTS_PAGE_SIZE))
  const from = total === 0 ? 0 : (page - 1) * REQUESTS_PAGE_SIZE + 1
  const to = Math.min(page * REQUESTS_PAGE_SIZE, total)

  const refresh = () => setRefreshToken((value) => value + 1)

  const handleChanged = (updated, message) => {
    setToast(message)
    if (!updated) {
      setSelected(null)
      refresh()
      return
    }
    setSelected(updated)
    refresh()
  }

  return (
    <Container className="py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl text-white sm:text-3xl">الطلبات</h1>
          <p className="mt-2 text-sm text-navy-100/65">
            {loading ? 'جارٍ التحميل…' : `${total.toLocaleString('ar-EG')} طلب`}
          </p>
        </div>
        <Button variant="ghostLight" size="md" onClick={refresh} disabled={loading}>
          تحديث
        </Button>
      </div>

      <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-1.5 lg:col-span-2">
          <label htmlFor="search" className="text-xs text-navy-100/60">
            بحث بالاسم أو رقم الهاتف
          </label>
          <div className="relative">
            <input
              id="search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="اكتب الاسم أو جزءًا من الرقم"
              className="w-full rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none placeholder:text-navy-200/40 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/25"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="status-filter" className="text-xs text-navy-100/60">
            الحالة
          </label>
          <select
            id="status-filter"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value)
              setPage(1)
            }}
            className="rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none focus:border-gold-400 focus:ring-2 focus:ring-gold-400/25"
          >
            <option value="all">كل الحالات</option>
            {REQUEST_STATUSES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="date-filter" className="text-xs text-navy-100/60">
            التاريخ
          </label>
          <select
            id="date-filter"
            value={dateRange}
            onChange={(event) => {
              setDateRange(event.target.value)
              setPage(1)
            }}
            className="rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm text-white outline-none focus:border-gold-400 focus:ring-2 focus:ring-gold-400/25"
          >
            {DATE_FILTERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error ? (
        <p role="alert" className="mt-6 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      <div className="mt-6 overflow-hidden rounded-3xl border border-white/10">
        {/* جدول للشاشات الكبيرة */}
        <table className="hidden w-full text-start text-sm md:table">
          <thead className="bg-white/[0.06] text-xs text-navy-100/60">
            <tr>
              <th scope="col" className="px-4 py-3 text-start font-medium">العميل</th>
              <th scope="col" className="px-4 py-3 text-start font-medium">الهاتف</th>
              <th scope="col" className="px-4 py-3 text-start font-medium">المحافظة</th>
              <th scope="col" className="px-4 py-3 text-start font-medium">الخدمة</th>
              <th scope="col" className="px-4 py-3 text-start font-medium">الحالة</th>
              <th scope="col" className="px-4 py-3 text-start font-medium">التاريخ</th>
              <th scope="col" className="px-4 py-3 text-start font-medium">
                <span className="sr-only">تفاصيل</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading && requests.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-navy-100/60">جارٍ تحميل الطلبات…</td>
              </tr>
            ) : requests.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-navy-100/60">
                  لا توجد طلبات مطابقة للبحث أو الفلتر الحالي.
                </td>
              </tr>
            ) : (
              requests.map((request) => (
                <tr key={request.id} className="bg-white/[0.02] transition-colors hover:bg-white/[0.05]">
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setSelected(request)}
                      className="text-start text-white hover:text-gold-200"
                    >
                      {request.customer_name}
                    </button>
                    <p className="text-[11px] text-navy-100/40">{shortReference(request.id)}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-navy-100/80" dir="ltr">
                    {request.phone}
                  </td>
                  <td className="px-4 py-3 text-navy-100/80">{request.governorate}</td>
                  <td className="px-4 py-3 text-navy-100/80">{request.service?.name ?? '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={request.status} /></td>
                  <td className="px-4 py-3 text-xs text-navy-100/60">{formatDateTime(request.created_at)}</td>
                  <td className="px-4 py-3 text-end">
                    <button
                      type="button"
                      onClick={() => setSelected(request)}
                      className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-navy-100/80 transition-colors hover:border-gold-400/50 hover:text-white"
                    >
                      فتح
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* بطاقات للموبايل */}
        <ul className="divide-y divide-white/5 md:hidden">
          {loading && requests.length === 0 ? (
            <li className="px-4 py-10 text-center text-sm text-navy-100/60">جارٍ تحميل الطلبات…</li>
          ) : requests.length === 0 ? (
            <li className="px-4 py-10 text-center text-sm text-navy-100/60">
              لا توجد طلبات مطابقة للبحث أو الفلتر الحالي.
            </li>
          ) : (
            requests.map((request) => (
              <li key={request.id}>
                <button
                  type="button"
                  onClick={() => setSelected(request)}
                  className="flex w-full flex-col gap-2 px-4 py-4 text-start transition-colors hover:bg-white/[0.04]"
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-sm text-white">{request.customer_name}</span>
                    <StatusBadge status={request.status} />
                  </span>
                  <span className="text-xs text-navy-100/60">
                    <span dir="ltr" className="font-mono">{request.phone}</span> · {request.governorate}
                  </span>
                  <span className="flex items-center justify-between gap-3 text-[11px] text-navy-100/40">
                    <span>{request.service?.name ?? '—'}</span>
                    <span>{formatDateTime(request.created_at)}</span>
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-navy-100/60">
        <p>
          {total === 0 ? 'لا نتائج' : `عرض ${from.toLocaleString('ar-EG')}–${to.toLocaleString('ar-EG')} من ${total.toLocaleString('ar-EG')}`}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page <= 1 || loading}
            className="rounded-full border border-white/15 px-3 py-1.5 transition-colors hover:border-gold-400/50 hover:text-white disabled:opacity-40"
          >
            السابق
          </button>
          <span className="px-1">
            صفحة {page.toLocaleString('ar-EG')} من {totalPages.toLocaleString('ar-EG')}
          </span>
          <button
            type="button"
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
            disabled={page >= totalPages || loading}
            className="rounded-full border border-white/15 px-3 py-1.5 transition-colors hover:border-gold-400/50 hover:text-white disabled:opacity-40"
          >
            التالي
          </button>
        </div>
      </div>

      {selected ? (
        <RequestDetails
          request={selected}
          canDelete={isAdmin}
          onClose={() => setSelected(null)}
          onChanged={handleChanged}
        />
      ) : null}

      {toast ? (
        <div
          role="status"
          className="fixed bottom-6 start-1/2 z-80 -translate-x-1/2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-5 py-2.5 text-sm text-emerald-100 backdrop-blur"
        >
          {toast}
        </div>
      ) : null}
    </Container>
  )
}
