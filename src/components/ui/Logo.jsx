import { siteConfig, isFilled } from '@/lib/siteConfig'
import { cn } from '@/utils/cn'

/**
 * مكان الشعار الرسمي.
 * يظهر الشعار عند إضافة ملفه في src/lib/siteConfig.js،
 * وإلا يظهر إطار مخصص واضح للشعار بدلًا من شعار عشوائي.
 */
export default function Logo({ tone = 'dark', withName = true, className }) {
  const hasLogo = isFilled(siteConfig.logo.src)

  return (
    <div className={cn('flex items-center gap-3', className)}>
      {hasLogo ? (
        <img
          src={siteConfig.logo.src}
          alt={siteConfig.logo.alt}
          className="h-11 w-11 shrink-0 rounded-full object-contain"
        />
      ) : (
        <span
          aria-label="مكان الشعار الرسمي"
          className={cn(
            'grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-dashed text-[9px] leading-tight',
            tone === 'light'
              ? 'border-white/35 text-white/50'
              : 'border-navy-300 text-navy-400',
          )}
        >
          اللوجو
        </span>
      )}

      {withName ? (
        <span className="flex flex-col leading-tight">
          <span
            className={cn(
              'font-display text-base font-bold sm:text-lg',
              tone === 'light' ? 'text-white' : 'text-navy-900',
            )}
          >
            {siteConfig.name}
          </span>
          <span
            className={cn(
              'text-[11px]',
              tone === 'light' ? 'text-gold-300/80' : 'text-gold-600',
            )}
          >
            لإبادة الحشرات والقوارض
          </span>
        </span>
      ) : null}
    </div>
  )
}
