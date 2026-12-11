import { useLocation, useNavigate } from 'react-router-dom'
import { PATHS } from '@/routes/paths'
import { scrollToSection } from '@/utils/scroll'

/**
 * رابط قسم يعمل من أي صفحة: يعيد التوجيه للرئيسية ثم يمرر للقسم.
 */
export default function SectionLink({ sectionId, className, children, onClick }) {
  const navigate = useNavigate()
  const location = useLocation()

  const handleClick = (event) => {
    event.preventDefault()
    onClick?.()

    if (!sectionId) {
      if (location.pathname !== PATHS.home) navigate(PATHS.home)
      else window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (location.pathname !== PATHS.home) {
      navigate(PATHS.home)
      window.setTimeout(() => scrollToSection(sectionId), 120)
      return
    }

    scrollToSection(sectionId)
  }

  return (
    <a href={sectionId ? `#${sectionId}` : PATHS.home} onClick={handleClick} className={className}>
      {children}
    </a>
  )
}
