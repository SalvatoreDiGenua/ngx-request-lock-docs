import { RouteSeoData } from '../../core/services/seo-router-service';

const description =
  'Use ngxRequestLock and event.context to disable a button during an Angular HTTP request. Try form submission, loading labels and a custom spinner.';

export const DIRECTIVE_USAGE_PAGE_SEO: RouteSeoData = {
  title: 'Disable an Angular button on click | ngxRequestLock examples',
  description,
  structuredData: [
    {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      inLanguage: 'en',
      headline: 'Disable an Angular button on click',
      description,
      url: 'https://ngx-request-lock-docs.netlify.app/directive-usage/',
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
          name: 'Directive Usage',
          item: 'https://ngx-request-lock-docs.netlify.app/directive-usage/',
        },
      ],
    },
  ],
};
