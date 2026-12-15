import { RouteSeoData } from '../../core/services/seo-router-service';

const description =
  'Disable Angular buttons on click with ngx-request-lock. Track pending HTTP requests with signals and share loading state across related buttons.';

export const HOME_PAGE_SEO: RouteSeoData = {
  title: 'ngx-request-lock | Disable buttons during Angular HTTP calls',
  description,
  structuredData: {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: 'ngx-request-lock',
    description,
    programmingLanguage: 'TypeScript',
    runtimePlatform: 'Angular 22',
    license:
      'https://github.com/SalvatoreDiGenua/ngx-request-lock-docs/blob/main/LICENSE',
    codeRepository:
      'https://github.com/SalvatoreDiGenua/ngx-request-lock-docs/tree/main/projects/ngx-request-lock',
    url: 'https://ngx-request-lock-docs.netlify.app/',
    sameAs: 'https://www.npmjs.com/package/ngx-request-lock',
    author: {
      '@type': 'Person',
      name: 'Salvatore Di Genua',
      url: 'https://github.com/SalvatoreDiGenua',
    },
  },
};
