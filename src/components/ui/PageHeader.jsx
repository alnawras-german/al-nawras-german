import Container from '@/components/ui/Container'
import { Link } from 'react-router-dom'

/** ترويسة صفحة داخلية: خلفية داكنة، عنوان، وصف، ومسار تنقل. */
export default function PageHeader({ title, description, breadcrumb = [] }) {
  return (
    <section className="relative overflow-hidden bg-navy-950 pb-14 pt-28 text-sand-50 sm:pb-16 sm:pt-32">
      <div className="pattern-grid absolute inset-0 opacity-30" aria-hidden="true" />
      <div
        className="absolute -top-32 end-[-8%] size-96 rounded-full bg-gold-500/10 blur-3xl"
        aria-hidden="true"
      />
      <Container className="relative">
        {breadcrumb.length ? (
          <nav aria-label="مسار التنقل" className="mb-5 flex flex-wrap items-center gap-2 text-[11px] text-navy-100/55">
            <Link to="/" className="transition-colors hover:text-gold-300">
              الرئيسية
            </Link>
            {breadcrumb.map((item) => (
              <span key={item.label} className="flex items-center gap-2">
                <span aria-hidden="true">/</span>
                {item.to ? (
                  <Link to={item.to} className="transition-colors hover:text-gold-300">
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-gold-300/80">{item.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : null}

        <h1 className="max-w-3xl text-[1.75rem] leading-snug text-white sm:text-4xl lg:text-[2.6rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-navy-100/70 sm:text-base">
            {description}
          </p>
        ) : null}
      </Container>
    </section>
  )
}
