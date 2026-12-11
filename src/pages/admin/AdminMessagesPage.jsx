import { useEffect, useState } from 'react'
import Container from '@/components/ui/Container'
import Icon from '@/components/ui/Icon'
import { useAuth } from '@/hooks/useAuth'
import { formatDateTime } from '@/utils/format'
import { deleteMessage, fetchMessages, updateMessageStatus } from '@/services/messagesService'

const FILTERS = [
  { value: 'all', label: 'الكل' },
  { value: 'new', label: 'جديدة' },
  { value: 'read', label: 'مقروءة' },
  { value: 'archived', label: 'مؤرشفة' },
]

const STATUS_LABELS = { new: 'جديدة', read: 'مقروءة', archived: 'مؤرشفة' }

export default function AdminMessagesPage() {
  const { role } = useAuth()
  const isAdmin = role === 'admin'

  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('all')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const [openId, setOpenId] = useState('')
  const [refreshToken, setRefreshToken] = useState(0)

  useEffect(() => {
    let active = true
    ;(async () => {
      setLoading(true)
      const result = await fetchMessages({ status, search })
      if (!active) return
      setLoading(false)
      setMessages(result.messages ?? [])
      if (!result.ok) setNotice(result.message ?? 'تعذّر تحميل الرسائل.')
    })()
    return () => {
      active = false
    }
  }, [status, search, refreshToken])

  const refresh = () => setRefreshToken((value) => value + 1)

  const changeStatus = async (message, nextStatus) => {
    const response = await updateMessageStatus(message.id, nextStatus)
    if (!response.ok) {
      setNotice(response.message ?? 'تعذّر تحديث الحالة.')
      return
    }
    setNotice('تم تحديث حالة الرسالة.')
    refresh()
  }

  const remove = async (message) => {
    if (!window.confirm(`حذف رسالة «${message.name}»؟ لا يمكن التراجع.`)) return
    const response = await deleteMessage(message.id)
    if (!response.ok) {
      setNotice(response.message ?? 'تعذّر حذف الرسالة.')
      return
    }
    setNotice('تم حذف الرسالة.')
    refresh()
  }

  return (
    <Container className="py-10">
      <div>
        <h1 className="text-2xl text-white sm:text-3xl">رسائل التواصل</h1>
        <p className="mt-2 max-w-xl text-sm text-navy-100/60">
          الرسائل القادمة من صفحة التواصل. القراءة والأرشفة متاحة للموظف، والحذف للمدير فقط.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => setStatus(filter.value)}
            className={
              status === filter.value
                ? 'rounded-full border border-gold-400/60 bg-gold-400/15 px-4 py-1.5 text-xs text-gold-200'
                : 'rounded-full border border-white/15 px-4 py-1.5 text-xs text-navy-100/70 transition hover:bg-white/5'
            }
          >
            {filter.label}
          </button>
        ))}
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="بحث بالاسم أو الرقم أو النص"
          className="ms-auto w-full max-w-xs rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs text-white outline-none focus:border-gold-400/60"
        />
      </div>

      {notice ? (
        <p role="status" className="mt-5 rounded-2xl border border-gold-400/30 bg-gold-400/10 px-4 py-3 text-xs text-gold-200">
          {notice}
        </p>
      ) : null}

      <div className="mt-6 space-y-3">
        {loading ? <p className="text-sm text-navy-100/60">جارٍ التحميل…</p> : null}
        {!loading && messages.length === 0 ? (
          <p className="rounded-3xl border border-white/10 bg-white/5 px-4 py-10 text-center text-sm text-navy-100/60">
            لا توجد رسائل في هذا التصنيف.
          </p>
        ) : null}

        {messages.map((message) => {
          const open = openId === message.id
          return (
            <article key={message.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-white">{message.name}</p>
                    <span
                      className={
                        message.status === 'new'
                          ? 'rounded-full bg-gold-400/15 px-2.5 py-0.5 text-[10px] text-gold-200'
                          : message.status === 'archived'
                            ? 'rounded-full bg-white/5 px-2.5 py-0.5 text-[10px] text-navy-100/50'
                            : 'rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] text-emerald-300'
                      }
                    >
                      {STATUS_LABELS[message.status] ?? message.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-navy-100/50">
                    <span dir="ltr">{message.phone}</span>
                    {message.email ? <span dir="ltr"> · {message.email}</span> : null}
                    <span> · {formatDateTime(message.created_at)}</span>
                  </p>
                  {message.subject ? <p className="mt-1 text-xs text-navy-100/70">{message.subject}</p> : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? '' : message.id)}
                    className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-navy-100/80 transition hover:bg-white/10"
                  >
                    {open ? 'إخفاء' : 'عرض'}
                  </button>
                  {message.status !== 'read' ? (
                    <button
                      type="button"
                      onClick={() => changeStatus(message, 'read')}
                      className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-navy-100/80 transition hover:bg-white/10"
                    >
                      مقروءة
                    </button>
                  ) : null}
                  {message.status !== 'archived' ? (
                    <button
                      type="button"
                      onClick={() => changeStatus(message, 'archived')}
                      className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-navy-100/80 transition hover:bg-white/10"
                    >
                      أرشفة
                    </button>
                  ) : null}
                  {isAdmin ? (
                    <button
                      type="button"
                      onClick={() => remove(message)}
                      className="rounded-full border border-rose-400/30 px-3 py-1 text-[11px] text-rose-200 transition hover:bg-rose-500/10"
                    >
                      حذف
                    </button>
                  ) : null}
                </div>
              </div>

              {open ? (
                <p className="mt-3 whitespace-pre-line rounded-xl bg-navy-950/60 p-3 text-xs leading-relaxed text-navy-100/80">
                  {message.message}
                </p>
              ) : (
                <p className="mt-2 line-clamp-1 text-xs text-navy-100/50">{message.message}</p>
              )}
            </article>
          )
        })}
      </div>
    </Container>
  )
}
