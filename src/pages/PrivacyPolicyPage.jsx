import Container from '@/components/ui/Container'
import PageHeader from '@/components/ui/PageHeader'
import Prose from '@/components/ui/Prose'
import EmptyState from '@/components/ui/EmptyState'
import { PATHS } from '@/routes/paths'
import { useSeo } from '@/lib/seo'
import { useSettings } from '@/hooks/useSettings'

export default function PrivacyPolicyPage() {
  const { settings, raw } = useSettings()

  useSeo({
    title: 'سياسة الخصوصية',
    description: 'كيف نجمع بياناتك ونستخدمها ونحفظها في موقع الشركة.',
    path: PATHS.privacy,
  })

  return (
    <>
      <PageHeader
        title="سياسة الخصوصية"
        description="ما نجمعه من بيانات، ولماذا، وكيف يمكنك طلب حذفها."
        breadcrumb={[{ label: 'سياسة الخصوصية' }]}
      />

      <section className="bg-white py-14 sm:py-18">
        <Container className="max-w-3xl">
          {settings.privacy_policy ? (
            <Prose text={settings.privacy_policy} />
          ) : (
            <EmptyState
              title="لم تُنشر سياسة الخصوصية بعد"
              description="تُكتب سياسة الخصوصية من لوحة التحكم، وتظهر هنا بعد حفظها."
            />
          )}

          {raw?.updated_at ? (
            <p className="mt-8 border-t border-navy-100 pt-4 text-[11px] text-navy-500">
              آخر تحديث: {new Date(raw.updated_at).toLocaleDateString('ar-EG')}
            </p>
          ) : null}
        </Container>
      </section>
    </>
  )
}
