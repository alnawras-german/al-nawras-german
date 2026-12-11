import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Container from '@/components/ui/Container'
import Logo from '@/components/ui/Logo'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import { NAV_ITEMS, PATHS } from '@/routes/paths'
import { useScrolled } from '@/hooks/useScrolled'
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll'
import { cn } from '@/utils/cn'

export default function Header() {
  const scrolled = useScrolled(20)
  const { pathname } = useLocation()
  // كل الصفحات تبدأ بخلفية داكنة (هيرو أو ترويسة صفحة)، فالشريط داكن دائمًا ونصه فاتح دائمًا:
  // لا يوجد وضع نص داكن فوق خلفية شفافة، فلا ينخفض التباين في أي حالة تمرير.
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  useLockBodyScroll(menuOpen)

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-all duration-500',
          scrolled
            ? 'border-white/10 bg-navy-950/95 py-2 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.9)] backdrop-blur-xl'
            : 'border-white/5 bg-navy-950/70 py-4 backdrop-blur-md',
        )}
      >
        <Container className="flex items-center justify-between gap-6">
          <Link to={PATHS.home} aria-label="الصفحة الرئيسية" onClick={closeMenu}>
            <Logo tone="light" />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
            {NAV_ITEMS.map((item) => {
              const active = item.to === PATHS.home ? pathname === PATHS.home : pathname.startsWith(item.to)
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={cn(
                    'rounded-full px-3.5 py-2 text-sm transition-colors duration-300',
                    active
                      ? 'bg-white/12 font-semibold text-white'
                      : 'text-sand-100/85 hover:bg-white/10 hover:text-white',
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link to={PATHS.requestService} className="hidden sm:inline-flex">
              <Button variant="primary" size="md">
                اطلب خدمة
              </Button>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="فتح القائمة"
              aria-expanded={menuOpen}
              className={cn(
                'grid size-11 place-items-center rounded-full border border-white/25 text-white transition-colors hover:bg-white/10 lg:hidden',
              )}
            >
              <Icon name="menu" className="size-5" />
            </button>
          </div>
        </Container>
      </header>

      {/* قائمة الموبايل */}
      <div
        className={cn(
          'fixed inset-0 z-60 overflow-hidden lg:hidden',
          menuOpen ? 'pointer-events-auto' : 'pointer-events-none',
        )}
        aria-hidden={!menuOpen}
      >
        <div
          onClick={closeMenu}
          className={cn(
            'absolute inset-0 bg-navy-950/60 backdrop-blur-sm transition-opacity duration-300',
            menuOpen ? 'opacity-100' : 'opacity-0',
          )}
        />

        <div
          className={cn(
            'absolute inset-y-0 start-0 flex w-[86%] max-w-sm flex-col bg-navy-950 px-6 pb-8 pt-6 transition-transform duration-400 ease-out',
            menuOpen ? 'translate-x-0' : 'translate-x-full',
          )}
        >
          <div className="flex items-center justify-between">
            <Logo tone="light" />
            <button
              type="button"
              onClick={closeMenu}
              aria-label="إغلاق القائمة"
              className="grid size-10 place-items-center rounded-full border border-white/20 text-white"
            >
              <Icon name="close" className="size-5" />
            </button>
          </div>

          <nav className="mt-8 flex flex-col gap-1" aria-label="قائمة الموبايل">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={closeMenu}
                className="flex items-center justify-between rounded-2xl px-4 py-3 text-base text-sand-100/85 transition-colors hover:bg-white/5 hover:text-white"
              >
                {item.label}
                <Icon name="arrow" className="size-4 text-gold-400/70" />
              </Link>
            ))}
          </nav>

          <div className="mt-auto space-y-3 pt-8">
            <Link to={PATHS.requestService} onClick={closeMenu} className="block">
              <Button className="w-full">اطلب خدمة</Button>
            </Link>
            <Link
              to={PATHS.contact}
              onClick={closeMenu}
              className="block text-center text-xs text-navy-200/70 hover:text-gold-300"
            >
              تواصل معنا
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
