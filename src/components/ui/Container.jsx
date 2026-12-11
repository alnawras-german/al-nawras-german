import { cn } from '@/utils/cn'

export default function Container({ as: Tag = 'div', className, children }) {
  return <Tag className={cn('mx-auto w-full max-w-(--container-page) px-5 sm:px-8', className)}>{children}</Tag>
}
