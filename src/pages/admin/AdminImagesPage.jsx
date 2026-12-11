import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Container from '@/components/ui/Container'
import { useAuth } from '@/hooks/useAuth'
import { MEDIA_FOLDERS, fetchMediaUsage, listMedia, removeMedia } from '@/services/mediaService'
import { uploadImage, validateImage } from '@/services/storageService'

function formatSize(bytes) {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} بايت`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} ك.ب`
  return `${(bytes / (1024 * 1024)).toFixed(1)} م.ب`
}

/** مكتبة الصور: كل ما في المخزن، وأين يُستخدم، وحذف آمن. */
export default function AdminImagesPage() {
  const { isAdmin } = useAuth()
  const [files, setFiles] = useState([])
  const [usage, setUsage] = useState({})
  const [folder, setFolder] = useState('all')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadFolder, setUploadFolder] = useState('services')
  const inputRef = useRef(null)

  const [refreshToken, setRefreshToken] = useState(0)

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    setRefreshToken((value) => value + 1)
  }, [])

  useEffect(() => {
    let active = true
    ;(async () => {
      const [list, use] = await Promise.all([listMedia(), fetchMediaUsage()])
      if (!active) return
      setFiles(list.files)
      if (!list.ok) setError(list.message ?? 'تعذّر تحميل مكتبة الصور.')
      if (use.ok) setUsage(use.usage)
      setLoading(false)
    })()
    return () => {
      active = false
    }
  }, [refreshToken])

  const visible = useMemo(
    () => (folder === 'all' ? files : files.filter((file) => file.folder === folder)),
    [files, folder],
  )

  const totalSize = useMemo(() => files.reduce((sum, file) => sum + (file.size ?? 0), 0), [files])

  const handleUpload = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const check = validateImage(file)
    if (!check.ok) {
      setError(check.message)
      return
    }

    setUploading(true)
    setError('')
    setMessage('')
    const result = await uploadImage(file, uploadFolder)
    setUploading(false)

    if (!result.ok) {
      setError(result.message)
      return
    }
    setMessage(`تم رفع الصورة إلى ${uploadFolder}/ — انسخ المسار من البطاقة لاستخدامه.`)
    load()
  }

  const handleDelete = async (file) => {
    if ((usage[file.path] ?? []).length > 0) {
      setError('الصورة مستخدمة في الموقع. استبدلها أولًا من مكان استخدامها ثم احذفها.')
      setConfirming('')
      return
    }
    if (confirming !== file.path) {
      setConfirming(file.path)
      return
    }

    setConfirming('')
    const result = await removeMedia(file.path)
    if (!result.ok) {
      setError(result.message)
      return
    }
    setMessage(`تم حذف ${file.path}`)
    load()
  }

  if (!isAdmin) {
    return (
      <Container className="py-10">
        <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-navy-100/70">
          مكتبة الصور متاحة للمدير فقط.
        </p>
      </Container>
    )
  }

  return (
    <Container className="py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl text-white sm:text-3xl">مكتبة الصور</h1>
          <p className="mt-2 max-w-xl text-sm text-navy-100/60">
            {files.length.toLocaleString('ar-EG')} صورة — {formatSize(totalSize)}. لا تُحذف صورة مستخدمة في الموقع قبل استبدالها.
          </p>
        </div>
        <div className="flex items-end gap-2">
          <label className="grid gap-1 text-[11px] text-navy-100/60">
            المجلد
            <select
              value={uploadFolder}
              onChange={(event) => setUploadFolder(event.target.value)}
              className="rounded-xl border border-white/15 bg-navy-900 px-3 py-2 text-xs text-white outline-none focus:border-gold-400/60"
            >
              {MEDIA_FOLDERS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/x-icon"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="rounded-full bg-gold-400 px-5 py-2.5 text-sm font-semibold text-navy-950 transition hover:bg-gold-300 disabled:opacity-60"
          >
            {uploading ? 'جارٍ الرفع…' : 'رفع صورة'}
          </button>
        </div>
      </div>

      {message ? (
        <p role="status" className="mt-5 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-xs text-emerald-200">
          {message}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-5 rounded-2xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-xs text-rose-200">
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-1.5">
        {['all', ...MEDIA_FOLDERS].map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFolder(item)}
            className={
              folder === item
                ? 'rounded-full bg-gold-400/15 px-3 py-1.5 text-xs text-gold-200'
                : 'rounded-full px-3 py-1.5 text-xs text-navy-100/70 transition hover:bg-white/5 hover:text-white'
            }
          >
            {item === 'all' ? 'الكل' : item}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mt-8 text-sm text-navy-100/60">جارٍ تحميل الصور…</p>
      ) : visible.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-white/10 bg-white/5 px-4 py-6 text-center text-sm text-navy-100/60">
          لا توجد صور في هذا المجلد بعد.
        </p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((file) => {
            const used = usage[file.path] ?? []
            return (
              <li key={file.path} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
                <div className="grid h-40 place-items-center bg-navy-900/60">
                  <img src={file.url} alt="" loading="lazy" className="max-h-40 max-w-full object-contain" />
                </div>
                <div className="grid gap-2 p-4">
                  <p dir="ltr" className="truncate text-left text-[11px] text-navy-100/70" title={file.path}>
                    {file.path}
                  </p>
                  <p className="text-[11px] text-navy-100/50">
                    {formatSize(file.size)}
                    {file.updatedAt ? ` — ${new Date(file.updatedAt).toLocaleDateString('ar-EG')}` : ''}
                  </p>
                  {used.length > 0 ? (
                    <p className="text-[11px] text-gold-200/90">
                      مستخدمة في: {used.map((item) => item.label).join('، ')}
                    </p>
                  ) : (
                    <p className="text-[11px] text-navy-100/40">غير مستخدمة في أي مكان.</p>
                  )}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => navigator.clipboard?.writeText(file.path)}
                      className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-navy-100/70 transition hover:border-gold-400/40 hover:text-gold-200"
                    >
                      نسخ المسار
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(file)}
                      disabled={used.length > 0}
                      className={
                        confirming === file.path
                          ? 'rounded-full bg-rose-500 px-3 py-1 text-[11px] font-semibold text-white'
                          : 'rounded-full border border-rose-400/40 px-3 py-1 text-[11px] text-rose-200 transition hover:bg-rose-400/10 disabled:opacity-40'
                      }
                    >
                      {used.length > 0 ? 'مستخدمة' : confirming === file.path ? 'تأكيد الحذف' : 'حذف'}
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Container>
  )
}
