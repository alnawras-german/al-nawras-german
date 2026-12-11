import { Link } from 'react-router-dom'
import Container from '@/components/ui/Container'
import Button from '@/components/ui/Button'
import { PATHS } from '@/routes/paths'

export default function NotFoundPage() {
  return (
    <section className="bg-navy-950 pb-24 pt-36 text-sand-50">
      <Container className="text-center">
        <p className="font-display text-6xl font-bold text-gold-400">404</p>
        <h1 className="mt-4 text-2xl text-white sm:text-3xl">الصفحة غير موجودة</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-navy-100/70">
          الرابط الذي فتحته غير متاح. يمكنك الرجوع إلى الصفحة الرئيسية ومتابعة التصفح من هناك.
        </p>
        <Link to={PATHS.home} className="mt-8 inline-block">
          <Button>العودة للرئيسية</Button>
        </Link>
      </Container>
    </section>
  )
}
