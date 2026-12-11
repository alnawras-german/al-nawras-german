import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import PublicLayout from '@/layouts/PublicLayout'
import AdminLayout from '@/layouts/AdminLayout'
import RequireAdmin from '@/components/auth/RequireAdmin'
import HomePage from '@/pages/HomePage'
import RequestServicePage from '@/pages/RequestServicePage'
import NotFoundPage from '@/pages/NotFoundPage'
import AdminLoginPage from '@/pages/admin/AdminLoginPage'
import AdminHomePage from '@/pages/admin/AdminHomePage'
import AdminRequestsPage from '@/pages/admin/AdminRequestsPage'
import AdminServicesPage from '@/pages/admin/AdminServicesPage'
import { PATHS } from '@/routes/paths'

// صفحات الإدارة والصفحات العامة الثانوية تُحمَّل عند الحاجة فقط، فلا تثقل الصفحة الأولى.
const AboutPage = lazy(() => import('@/pages/AboutPage'))
const ServicesPage = lazy(() => import('@/pages/ServicesPage'))
const ServiceDetailsPage = lazy(() => import('@/pages/ServiceDetailsPage'))
const CoveragePage = lazy(() => import('@/pages/CoveragePage'))
const ArticlesPage = lazy(() => import('@/pages/ArticlesPage'))
const ArticleDetailsPage = lazy(() => import('@/pages/ArticleDetailsPage'))
const ContactPage = lazy(() => import('@/pages/ContactPage'))
const PrivacyPolicyPage = lazy(() => import('@/pages/PrivacyPolicyPage'))
const AdminArticlesPage = lazy(() => import('@/pages/admin/AdminArticlesPage'))
const AdminArticleEditorPage = lazy(() => import('@/pages/admin/AdminArticleEditorPage'))
const AdminCoveragePage = lazy(() => import('@/pages/admin/AdminCoveragePage'))
const AdminMessagesPage = lazy(() => import('@/pages/admin/AdminMessagesPage'))
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettingsPage'))
const AdminImagesPage = lazy(() => import('@/pages/admin/AdminImagesPage'))
const AdminUsersPage = lazy(() => import('@/pages/admin/AdminUsersPage'))

function AdminFallback() {
  return (
    <div className="grid min-h-screen place-items-center bg-navy-950 text-sm text-navy-100/60">
      جارٍ التحميل…
    </div>
  )
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path={PATHS.home} element={<HomePage />} />
        <Route path={PATHS.about} element={<AboutPage />} />
        <Route path={PATHS.services} element={<ServicesPage />} />
        <Route path="/services/:slug" element={<ServiceDetailsPage />} />
        <Route path={PATHS.coverage} element={<CoveragePage />} />
        <Route path={PATHS.articles} element={<ArticlesPage />} />
        <Route path="/articles/:slug" element={<ArticleDetailsPage />} />
        <Route path={PATHS.contact} element={<ContactPage />} />
        <Route path={PATHS.privacy} element={<PrivacyPolicyPage />} />
        <Route path={PATHS.requestService} element={<RequestServicePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* تسجيل الدخول خارج واجهة الإدارة، بلا أي تنقل داخلي */}
      <Route path={PATHS.adminLogin} element={<AdminLoginPage />} />

      {/* كل مسارات الإدارة محمية بالجلسة والدور، والحماية الفعلية في RLS */}
      <Route
        path={PATHS.admin}
        element={
          <RequireAdmin>
            <Suspense fallback={<AdminFallback />}>
              <AdminLayout />
            </Suspense>
          </RequireAdmin>
        }
      >
        <Route index element={<AdminHomePage />} />
        <Route path="requests" element={<AdminRequestsPage />} />
        <Route path="services" element={<AdminServicesPage />} />
        <Route path="articles" element={<AdminArticlesPage />} />
        <Route path="articles/new" element={<AdminArticleEditorPage />} />
        <Route path="articles/:id" element={<AdminArticleEditorPage />} />
        <Route path="coverage" element={<AdminCoveragePage />} />
        <Route path="messages" element={<AdminMessagesPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
        <Route path="images" element={<AdminImagesPage />} />
        <Route path="users" element={<AdminUsersPage />} />
      </Route>
    </Routes>
  )
}
