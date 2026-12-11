/** مسارات الموقع في مكان واحد. */
export const PATHS = {
  home: '/',
  about: '/about',
  services: '/services',
  serviceDetails: (slug) => `/services/${slug ?? ''}`,
  coverage: '/coverage',
  articles: '/articles',
  articleDetails: (slug) => `/articles/${slug ?? ''}`,
  contact: '/contact',
  privacy: '/privacy-policy',
  requestService: '/request-service',

  admin: '/admin',
  adminLogin: '/admin/login',
  adminRequests: '/admin/requests',
  adminServices: '/admin/services',
  adminArticles: '/admin/articles',
  adminArticleNew: '/admin/articles/new',
  adminArticleEdit: (id) => `/admin/articles/${id ?? ''}`,
  adminCoverage: '/admin/coverage',
  adminMessages: '/admin/messages',
  adminSettings: '/admin/settings',
  adminImages: '/admin/images',
  adminUsers: '/admin/users',
}

/** معرّفات أقسام الصفحة الرئيسية المستخدمة في التنقل الداخلي. */
export const SECTION_IDS = {
  scope: 'scope',
  about: 'about',
  services: 'services',
  coverage: 'coverage',
  process: 'process',
  articles: 'articles',
  contact: 'contact',
}

/** عناصر التنقل الرئيسية — كلها صفحات حقيقية. */
export const NAV_ITEMS = [
  { label: 'الرئيسية', to: PATHS.home },
  { label: 'عن الشركة', to: PATHS.about },
  { label: 'خدماتنا', to: PATHS.services },
  { label: 'التغطية', to: PATHS.coverage },
  { label: 'المقالات', to: PATHS.articles },
  { label: 'تواصل معنا', to: PATHS.contact },
]
