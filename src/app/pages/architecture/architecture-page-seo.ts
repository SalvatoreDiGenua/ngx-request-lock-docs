import { RouteSeoData } from '../../core/services/seo-router-service';

const description =
  'Follow a click through HttpContext, the Angular HTTP interceptor and isPending(). Compare a single POST with a POST and GET that share a request ID.';

export const ARCHITECTURE_PAGE_SEO: RouteSeoData = {
  title: 'Angular HTTP interceptor and signals | ngx-request-lock',
  description,
  structuredData: [
    {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      inLanguage: 'en',
      headline: 'How the HTTP interceptor works',
      description,
      url: 'https://ngx-request-lock-docs.netlify.app/architecture/',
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
          name: 'Architecture',
          item: 'https://ngx-request-lock-docs.netlify.app/architecture/',
        },
      ],
    },
  ],
};
