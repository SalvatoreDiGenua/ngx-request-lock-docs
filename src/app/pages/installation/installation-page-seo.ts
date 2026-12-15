import { RouteSeoData } from '../../core/services/seo-router-service';

const description =
  'Configure provideRequestLock() in Angular 22 or add the interceptor to your existing HttpClient setup. Test your first button and check the safety timeouts.';

export const INSTALLATION_PAGE_SEO: RouteSeoData = {
  title: 'Install ngx-request-lock in Angular 22 | Setup guide',
  description,
  structuredData: [
    {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      inLanguage: 'en',
      headline: 'Install ngx-request-lock in Angular 22',
      description,
      url: 'https://ngx-request-lock-docs.netlify.app/installation/',
      author: {
        '@type': 'Person',
        name: 'Salvatore Di Genua',
        url: 'https://github.com/SalvatoreDiGenua',
      },
      isPartOf: {
        '@type': 'SoftwareSourceCode',
        name: 'ngx-request-lock',
        url: 'https://ngx-request-lock-docs.netlify.app/',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: 'https://ngx-request-lock-docs.netlify.app/',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Installation and Setup',
          item: 'https://ngx-request-lock-docs.netlify.app/installation/',
        },
      ],
    },
  ],
};
