import { useEffect } from 'react'

/** يمنع تمرير الصفحة الخلفية عند فتح القائمة الجانبية. */
export function useLockBodyScroll(locked) {
  useEffect(() => {
    if (!locked) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [locked])
}
