import { RouteSeoData } from '../../core/services/seo-router-service';

const description =
  'See how a double click can send two POST requests in Angular. Compare a loading flag with a shared lock and learn when server-side idempotency matters.';

export const PROBLEM_PAGE_SEO: RouteSeoData = {
  title: 'Avoid duplicate HTTP requests in Angular | ngx-request-lock',
  description,
  structuredData: [
    {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      inLanguage: 'en',
      headline: 'Prevent double submits in Angular',
      description,
      url: 'https://ngx-request-lock-docs.netlify.app/problem/',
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
          name: 'Duplicate requests',
          item: 'https://ngx-request-lock-docs.netlify.app/problem/',
        },
      ],
    },
  ],
};
