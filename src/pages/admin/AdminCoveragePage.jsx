import { useEffect, useState } from 'react'
import Container from '@/components/ui/Container'
import Icon from '@/components/ui/Icon'
import { useAuth } from '@/hooks/useAuth'
import {
  createCoverage,
  deleteCoverage,
  fetchAllCoverage,
  updateCoverage,
} from '@/services/coverageService'

const EMPTY = { governorate: '', city: '', note: '', display_order: 0, is_active: true }

const inputClass =
  'w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-gold-400/60'

export default function AdminCoveragePage() {
  const { role } = useAuth()
  const isAdmin = role === 'admin'

  const [areas, setAreas] = useState([])
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [refreshToken, setRefreshToken] = useState(0)

  useEffect(() => {
    let active = true
    ;(async () => {
      const result = await fetchAllCoverage()
      if (!active) return
      setLoading(false)
      setAreas(result.areas ?? [])
      if (!result.ok) setNotice(result.message ?? 'تعذّر تحميل مناطق التغطية.')
    })()
    return () => {
      active = false
    }
  }, [refreshToken])

  const refresh = () => setRefreshToken((value) => value + 1)

  const openCreate = () => {
    setEditing('new')
    setForm(EMPTY)
    setError('')
  }

  const openEdit = (area) => {
    setEditing(area.id)
    setForm({
      governorate: area.governorate ?? '',
      city: area.city ?? '',
      note: area.note ?? '',
      display_order: area.display_order ?? 0,
      is_active: area.is_active,
    })
    setError('')
  }

  const closeForm = () => {
    setEditing(null)
    setForm(EMPTY)
    setError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    if (saving) return
    if (form.governorate.trim().length < 2) {
      setError('اسم المحافظة مطلوب.')
      return
    }
    setSaving(true)
    const payload = {
      governorate: form.governorate.trim(),
      city: form.city.trim(),
      note: form.note.trim(),
      display_order: Number(form.display_order) || 0,
      is_active: form.is_active,
    }
    const response = editing === 'new' ? await createCoverage(payload) : await updateCoverage(editing, payload)
    setSaving(false)
    if (!response.ok) {
      setError(response.message ?? 'تعذّر الحفظ.')
      return
    }
    setNotice(editing === 'new' ? 'تمت إضافة المنطقة.' : 'تم حفظ التعديلات.')
    closeForm()
    refresh()
  }

  const toggle = async (area) => {
    const response = await updateCoverage(area.id, { ...area, is_active: !area.is_active })
    if (!response.ok) setNotice(response.message ?? 'تعذّر تحديث الحالة.')
    else refresh()
  }

  const remove = async (area) => {
    const label = area.city ? `${area.governorate} — ${area.city}` : area.governorate
    if (!window.confirm(`حذف «${label}» من التغطية؟`)) return
    const response = await deleteCoverage(area.id)
    if (!response.ok) setNotice(response.message ?? 'تعذّر الحذف.')
    else {
      setNotice('تم حذف المنطقة.')
      refresh()
    }
  }

  return (
    <Container className="py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl text-white sm:text-3xl">مناطق التغطية</h1>
          <p className="mt-2 max-w-xl text-sm text-navy-100/60">
            المحافظات والمدن التي تخدمها الشركة فعلًا. لا تُضف منطقة قبل التأكد من تغطيتها.
          </p>
        </div>
        {isAdmin ? (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-5 py-2.5 text-sm font-semibold text-navy-950 transition hover:bg-gold-300"
          >
            <Icon name="spark" className="size-4" />
            إضافة منطقة
          </button>
        ) : null}
      </div>

      {notice ? (
        <p role="status" className="mt-6 rounded-2xl border border-gold-400/30 bg-gold-400/10 px-4 py-3 text-xs text-gold-200">
          {notice}
        </p>
      ) : null}

      <div className="mt-6 overflow-hidden rounded-3xl border border-white/10">
        <table className="w-full text-start text-sm">
          <thead className="bg-white/5 text-[11px] uppercase tracking-wider text-navy-100/50">
            <tr>
              <th className="px-4 py-3 text-start font-medium">المحافظة</th>
              <th className="px-4 py-3 text-start font-medium">المدينة</th>
              <th className="hidden px-4 py-3 text-start font-medium md:table-cell">ملاحظة</th>
              <th className="px-4 py-3 text-start font-medium">الحالة</th>
              <th className="px-4 py-3 text-start font-medium">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-navy-100/60">
                  جارٍ التحميل…
                </td>
              </tr>
            ) : areas.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-navy-100/60">
                  لا توجد مناطق مضافة بعد.
                </td>
              </tr>
            ) : (
              areas.map((area) => (
                <tr key={area.id}>
                  <td className="px-4 py-3 text-white">{area.governorate}</td>
                  <td className="px-4 py-3 text-xs text-navy-100/70">{area.city ?? '—'}</td>
                  <td className="hidden px-4 py-3 text-xs text-navy-100/50 md:table-cell">{area.note ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        area.is_active
                          ? 'rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] text-emerald-300'
                          : 'rounded-full bg-white/5 px-3 py-1 text-[11px] text-navy-100/50'
                      }
                    >
                      {area.is_active ? 'مفعّلة' : 'معطّلة'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {isAdmin ? (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(area)}
                          className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-navy-100/80 transition hover:bg-white/10"
                        >
                          تعديل
                        </button>
                        <button
                          type="button"
                          onClick={() => toggle(area)}
                          className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-navy-100/80 transition hover:bg-white/10"
                        >
                          {area.is_active ? 'تعطيل' : 'تفعيل'}
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(area)}
                          className="rounded-full border border-rose-400/30 px-3 py-1 text-[11px] text-rose-200 transition hover:bg-rose-500/10"
                        >
                          حذف
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-navy-100/40">للمدير فقط</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-navy-950/80 p-4 sm:items-center">
          <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-white/10 bg-navy-950 p-6">
            <h2 className="text-lg text-white">{editing === 'new' ? 'منطقة جديدة' : 'تعديل المنطقة'}</h2>

            <div className="mt-5 grid gap-3">
              <label className="grid gap-1.5 text-xs text-navy-100/70">
                المحافظة
                <input
                  value={form.governorate}
                  onChange={(event) => setForm((current) => ({ ...current, governorate: event.target.value }))}
                  className={inputClass}
                />
              </label>
              <label className="grid gap-1.5 text-xs text-navy-100/70">
                المدينة أو المنطقة (اختياري)
                <input
                  value={form.city}
                  onChange={(event) => setForm((current) => ({ ...current, city: event.target.value }))}
                  className={inputClass}
                />
              </label>
              <label className="grid gap-1.5 text-xs text-navy-100/70">
                ملاحظة (اختياري)
                <input
                  value={form.note}
                  onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))}
                  className={inputClass}
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1.5 text-xs text-navy-100/70">
                  الترتيب
                  <input
                    type="number"
                    min="0"
                    value={form.display_order}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, display_order: event.target.value }))
                    }
                    className={inputClass}
                  />
                </label>
                <label className="flex items-center gap-2 self-end pb-2 text-xs text-navy-100/70">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.checked }))}
                    className="size-4 rounded border-white/20 bg-white/5"
                  />
                  مفعّلة
                </label>
              </div>
            </div>

            {error ? (
              <p role="alert" className="mt-4 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-200">
                {error}
              </p>
            ) : null}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-full border border-white/15 px-4 py-2 text-xs text-navy-100/70 transition hover:bg-white/5"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-gold-400 px-5 py-2 text-xs font-semibold text-navy-950 transition hover:bg-gold-300 disabled:opacity-60"
              >
                {saving ? 'جارٍ الحفظ…' : 'حفظ'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </Container>
  )
}
