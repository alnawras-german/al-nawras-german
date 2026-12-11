import { useReveal } from '@/hooks/useReveal'
import { cn } from '@/utils/cn'

/** غلاف يضيف ظهورًا تدريجيًا هادئًا عند التمرير. */
export default function Reveal({ as: Tag = 'div', className, children, ...props }) {
  const ref = useReveal()

  return (
    <Tag ref={ref} className={cn('reveal', className)} {...props}>
      {children}
    </Tag>
  )
}
