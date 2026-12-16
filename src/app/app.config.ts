import {
  ApplicationConfig,
  inject,
  isDevMode,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  provideRouter,
  withInMemoryScrolling,
  withViewTransitions,
} from '@angular/router';
import { provideTransloco } from '@jsverse/transloco';
import { provideTranslocoPersistLang } from '@jsverse/transloco-persist-lang';
import { provideRequestLock } from 'ngx-request-lock';

import { routes } from './app.routes';
import { TranslocoHttpLoader } from './core/i18n/transloco-loader';
import { provideClientHydration } from '@angular/platform-browser';
import { SeoRouterService } from './core/services/seo-router-service';
import {
  LocationStrategy,
  TrailingSlashPathLocationStrategy,
} from '@angular/common';

import { preferences } from './core/preferences';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LocationStrategy, useClass: TrailingSlashPathLocationStrategy },
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'top',
        anchorScrolling: 'enabled',
      }),
      withViewTransitions(),
    ),
    provideAppInitializer(() => inject(SeoRouterService).init()),
    // Registers HttpClient with the ngx-request-lock functional interceptor.
    // Do NOT add a separate provideHttpClient() call - it would override this.
    provideRequestLock(),
    provideTransloco({
      config: {
        availableLangs: ['en', 'it'],
        defaultLang: 'en',
        fallbackLang: 'en',
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: TranslocoHttpLoader,
    }),
    provideTranslocoPersistLang({
      storage: { useValue: preferences },
      storageKey: 'ngx-request-lock-docs.language',
    }),
    provideClientHydration(),
  ],
};
