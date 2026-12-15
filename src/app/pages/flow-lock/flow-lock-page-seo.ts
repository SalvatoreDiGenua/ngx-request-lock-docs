import { RouteSeoData } from '../../core/services/seo-router-service';

const description =
  'Use one requestId to coordinate Save and Refresh across a POST and a GET. Check form submissions with isPending() and show when a panel is busy.';

export const FLOW_LOCK_PAGE_SEO: RouteSeoData = {
  title: 'Chain POST and GET requests in Angular | ngx-request-lock',
  description,
  structuredData: [
    {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      inLanguage: 'en',
      headline: 'Chain HTTP requests in Angular',
      description,
      url: 'https://ngx-request-lock-docs.netlify.app/flow-lock/',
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
          name: 'Chained HTTP requests',
          item: 'https://ngx-request-lock-docs.netlify.app/flow-lock/',
        },
      ],
    },
  ],
};
