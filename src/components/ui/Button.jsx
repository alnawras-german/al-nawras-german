import { cn } from '@/utils/cn'

const variants = {
  primary:
    'bg-gold-500 text-navy-950 hover:bg-gold-400 active:bg-gold-600 shadow-[0_10px_30px_-14px_rgb(201_162_39_/_0.9)]',
  dark: 'bg-navy-900 text-sand-50 hover:bg-navy-800 active:bg-navy-950',
  outline:
    'border border-navy-200 bg-white/60 text-navy-800 hover:border-gold-400 hover:bg-white hover:text-navy-900',
  ghostLight:
    'border border-white/25 bg-white/5 text-sand-50 hover:border-gold-300/60 hover:bg-white/10',
}

const sizes = {
  md: 'h-11 px-5 text-sm',
  lg: 'h-13 px-7 text-base',
}

/**
 * زر موحّد. يتحول إلى رابط تلقائيًا عند تمرير href.
 */
export default function Button({
  as,
  href,
  variant = 'primary',
  size = 'lg',
  className,
  children,
  ...props
}) {
  const Tag = as ?? (href ? 'a' : 'button')
  const classes = cn(
    'inline-flex select-none items-center justify-center gap-2 rounded-full font-medium transition-all duration-300',
    'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold-500',
    'disabled:pointer-events-none disabled:opacity-50',
    variants[variant],
    sizes[size],
    className,
  )

  return (
    <Tag className={classes} href={href} {...props}>
      {children}
    </Tag>
  )
}
