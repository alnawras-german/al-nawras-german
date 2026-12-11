import { useRef, useState } from 'react'
import Icon from '@/components/ui/Icon'
import { deleteImage, publicImageUrl, uploadImage, validateImage } from '@/services/storageService'
import { cn } from '@/utils/cn'

/**
 * رفع صورة واحدة إلى المخزن مع معاينة واستبدال وحذف.
 * يعيد المسار المخزّن (لا الرابط) لتحفظه الصفحة في قاعدة البيانات.
 */
export default function ImageUpload({ value, onChange, folder = 'general', label = 'الصورة', className, tone = 'light' }) {
  const dark = tone === 'dark'
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const preview = publicImageUrl(value)

  const handleFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const check = validateImage(file)
    if (!check.ok) {
      setMessage(check.message)
      return
    }

    setBusy(true)
    setMessage('')
    const result = await uploadImage(file, folder)
    if (result.ok) {
      if (value) await deleteImage(value)
      onChange(result.path)
    } else {
      setMessage(result.message)
    }
    setBusy(false)
  }

  const handleRemove = async () => {
    if (!value) return
    setBusy(true)
    const result = await deleteImage(value)
    if (result.ok) onChange('')
    else setMessage(result.message)
    setBusy(false)
  }

  return (
    <div className={cn('space-y-2', className)}>
      <p className={cn('text-sm font-medium', dark ? 'text-navy-100/80' : 'text-navy-900')}>{label}</p>

      <div className="flex items-center gap-4">
        <div
          className={cn(
            'grid size-24 shrink-0 place-items-center overflow-hidden rounded-2xl border border-dashed',
            dark ? 'border-white/15 bg-white/5' : 'border-navy-200 bg-sand-50',
          )}
        >
          {preview ? (
            <img src={preview} alt="معاينة" className="size-full object-cover" />
          ) : (
            <Icon name="layers" className={cn('size-6', dark ? 'text-navy-100/30' : 'text-navy-300')} />
          )}
        </div>

        <div className="flex flex-col gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/x-icon"
            className="hidden"
            onChange={handleFile}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs transition-colors disabled:opacity-50',
                dark
                  ? 'border-white/15 text-navy-100/80 hover:border-gold-400/60 hover:text-white'
                  : 'border-navy-200 text-navy-800 hover:border-gold-400 hover:text-navy-900',
              )}
            >
              {busy ? 'جارٍ الرفع…' : preview ? 'استبدال الصورة' : 'اختيار صورة'}
            </button>
            {preview ? (
              <button
                type="button"
                disabled={busy}
                onClick={handleRemove}
                className="rounded-full border border-red-200 px-3.5 py-1.5 text-xs text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
              >
                حذف
              </button>
            ) : null}
          </div>
          <p className={cn('text-[11px]', dark ? 'text-navy-100/45' : 'text-navy-500')}>
            PNG أو JPG أو WebP أو ICO، بحد أقصى ٥ ميجابايت.
          </p>
        </div>
      </div>

      {message ? <p className="text-[11px] text-red-600">{message}</p> : null}
    </div>
  )
}
