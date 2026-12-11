import { Link } from 'react-router-dom'
import Container from '@/components/ui/Container'
import PageHeader from '@/components/ui/PageHeader'
import Prose from '@/components/ui/Prose'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'
import Reveal from '@/components/ui/Reveal'
import { PATHS } from '@/routes/paths'
import { useSeo } from '@/lib/seo'
import { useSettings } from '@/hooks/useSettings'
import { publicImageUrl } from '@/services/storageService'
import aboutFallback from '@/assets/about/technician.webp'

export default function AboutPage() {
  const { settings } = useSettings()

  useSeo({
    title: 'عن الشركة',
    description: settings.about_intro || settings.seo_description || '',
    path: PATHS.about,
  })

  const aboutImage = publicImageUrl(settings.about_image_path) || aboutFallback

  const blocks = [
    { title: 'من نحن', text: settings.about_intro },
    { title: 'رسالتنا', text: settings.about_mission },
    { title: 'رؤيتنا', text: settings.about_vision },
  ].filter((block) => block.text)

  return (
    <>
      <PageHeader
        title="عن الشركة"
        description={settings.tagline}
        breadcrumb={[{ label: 'عن الشركة' }]}
      />

      <section className="bg-white py-14 sm:py-18">
        <Container>
          {aboutImage ? (
            <figure className="mb-12 overflow-hidden rounded-[2rem] border border-navy-100">
              <img
                src={aboutImage}
                alt="فني إبادة يحمل أدواته عند باب شقة سكنية"
                className="aspect-[16/7] w-full object-cover"
                width="1400"
                height="933"
                loading="lazy"
              />
              <figcaption className="bg-sand-50 px-4 py-2 text-[11px] text-navy-500">
                صورة توضيحية لأدوات العمل — وليست صورة لأفراد فريق الشركة.
              </figcaption>
            </figure>
          ) : null}
        </Container>

        <Container className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Reveal className="space-y-8">
              {blocks.length === 0 ? (
                <p className="text-sm text-navy-600">
                  محتوى هذه الصفحة يُكتب من لوحة التحكم، ولم يُضف بعد.
                </p>
              ) : null}

              {blocks.map((block) => (
                <article key={block.title}>
                  <h2 className="text-xl font-bold text-navy-900 sm:text-2xl">{block.title}</h2>
                  <Prose text={block.text} className="mt-3" />
                </article>
              ))}

              {settings.about_values ? (
                <article>
                  <h2 className="text-xl font-bold text-navy-900 sm:text-2xl">قيمنا</h2>
                  <Prose text={settings.about_values} className="mt-3" />
                </article>
              ) : null}
            </Reveal>
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-3xl border border-navy-100 bg-sand-50 p-6">
              <h2 className="text-base font-bold text-navy-900">تحتاج خدمة؟</h2>
              <p className="mt-2 text-sm leading-relaxed text-navy-600">
                أرسل طلبك من الموقع، وسنتواصل معك على القناة التي تختارها.
              </p>
              <div className="mt-5 flex flex-col gap-2">
                <Link to={PATHS.requestService}>
                  <Button size="md" className="w-full">
                    اطلب خدمة
                    <Icon name="arrow" className="size-4" />
                  </Button>
                </Link>
                <Link to={PATHS.contact}>
                  <Button variant="outline" size="md" className="w-full">
                    تواصل معنا
                  </Button>
                </Link>
              </div>
            </div>
          </aside>
        </Container>
      </section>
    </>
  )
}
