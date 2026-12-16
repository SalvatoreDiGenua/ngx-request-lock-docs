import { Routes } from '@angular/router';
import { HOME_PAGE_SEO } from './pages/home/home-page-seo';
import { PROBLEM_PAGE_SEO } from './pages/problem/problem-page-seo';
import { ARCHITECTURE_PAGE_SEO } from './pages/architecture/architecture-page-seo';
import { INSTALLATION_PAGE_SEO } from './pages/installation/installation-page-seo';
import { DIRECTIVE_USAGE_PAGE_SEO } from './pages/directive-usage/directive-usage-page-seo';
import { FLOW_LOCK_PAGE_SEO } from './pages/flow-lock/flow-lock-page-seo';
import { activateLanguage } from './core/i18n/locale-routes';
import { localizedSeo } from './core/services/localized-seo';

const contentRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/home/home-page'),
    title: HOME_PAGE_SEO.title,
    data: {
      seo: HOME_PAGE_SEO,
    },
  },
  {
    path: 'problem',
    loadComponent: () => import('./pages/problem/problem-page'),
    title: PROBLEM_PAGE_SEO.title,
    data: {
      seo: PROBLEM_PAGE_SEO,
    },
  },
  {
    path: 'architecture',
    loadComponent: () => import('./pages/architecture/architecture-page'),
    title: ARCHITECTURE_PAGE_SEO.title,
    data: {
      seo: ARCHITECTURE_PAGE_SEO,
    },
  },
  {
    path: 'installation',
    loadComponent: () => import('./pages/installation/installation-page'),
    title: INSTALLATION_PAGE_SEO.title,
    data: {
      seo: INSTALLATION_PAGE_SEO,
    },
  },
  {
    path: 'directive-usage',
    loadComponent: () =>
      import('./pages/directive-usage/directive-usage-page/directive-usage-page'),
    title: DIRECTIVE_USAGE_PAGE_SEO.title,
    data: {
      seo: DIRECTIVE_USAGE_PAGE_SEO,
    },
  },
  {
    path: 'flow-lock',
    loadComponent: () =>
      import('./pages/flow-lock/flow-lock-page/flow-lock-page'),
    title: FLOW_LOCK_PAGE_SEO.title,
    data: {
      seo: FLOW_LOCK_PAGE_SEO,
    },
  },
];

const italianCopy = [
  {
    title: 'Pulsanti e richieste HTTP in Angular | ngx-request-lock',
    description:
      'Disabilita i pulsanti Angular al clic con ngx-request-lock. Usa un signal per mostrare il caricamento e lo stesso ID per coordinare più richieste HTTP.',
  },
  {
    title: 'Richieste HTTP duplicate in Angular | ngx-request-lock',
    description:
      'Due clic su Salva possono inviare due POST. Confronta una variabile booleana con il blocco del pulsante e scopri quando serve l’idempotenza sul server.',
    headline: 'Evitare il doppio invio in Angular',
    breadcrumb: 'Doppio invio',
  },
  {
    title: 'Interceptor HTTP e signal in Angular | ngx-request-lock',
    description:
      'Segui il contatore di ngx-request-lock nel diagramma. Confronta un POST con un POST seguito da GET e scopri quando il pulsante si riattiva in Angular.',
    headline: 'Come funziona l’interceptor HTTP',
    breadcrumb: 'Interceptor HTTP',
  },
  {
    title: 'Installare ngx-request-lock in Angular 22 con npm',
    description:
      'Configura provideRequestLock() in Angular 22 o aggiungi l’interceptor a HttpClient. Prova il primo pulsante e verifica i timeout di 500 ms e 10 secondi.',
    headline: 'Installare ngx-request-lock in Angular 22',
    breadcrumb: 'Installazione',
  },
  {
    title: 'Disabilitare un pulsante Angular al clic | ngxRequestLock',
    description:
      'Usa ngxRequestLock ed event.context per disabilitare un pulsante durante una richiesta HTTP. Prova gli esempi con moduli, etichette e spinner.',
    headline: 'Disabilitare un pulsante al clic',
    breadcrumb: 'Direttiva ngxRequestLock',
  },
  {
    title: 'Concatenare POST e GET in Angular | ngx-request-lock',
    description:
      'Coordina Salva e Ricarica con lo stesso requestId durante un POST seguito da GET. Usa isPending() per controllare l’invio del modulo e mostrare il caricamento.',
    headline: 'Concatenare richieste HTTP in Angular',
    breadcrumb: 'Richieste concatenate',
  },
] as const;

export const routes: Routes = [
  ...contentRoutes.map((route) => ({
    ...route,
    canActivate: [activateLanguage('en')],
    data: { ...route.data, language: 'en' },
  })),
  // Client-side navigation preserves the final empty URL segment in `/it/`.
  // Normalize it before matching the Italian parent's empty home route.
  { path: 'it/', redirectTo: 'it', pathMatch: 'full' },
  {
    path: 'it',
    children: [
      ...contentRoutes.map((route, index) => ({
        ...route,
        canActivate: [activateLanguage('it')],
        title: italianCopy[index].title,
        data: {
          seo: localizedSeo(
            route.data?.['seo'],
            route.path === '' ? '/' : `/${route.path}/`,
            'it',
            italianCopy[index],
          ),
          language: 'it',
        },
      })),
      {
        path: '**',
        loadComponent: () => import('./pages/not-found/not-found-page'),
        canActivate: [activateLanguage('it')],
        title: 'Pagina non trovata | ngx-request-lock',
        data: { noIndex: true, language: 'it' },
      },
    ],
  },
  { path: 'examples', redirectTo: 'directive-usage/', pathMatch: 'full' },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found-page'),
    canActivate: [activateLanguage('en')],
    title: 'Page not found | ngx-request-lock',
    data: { noIndex: true, language: 'en' },
  },
];
