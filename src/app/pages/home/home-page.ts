import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { CodeBlockComponent } from '../../shared/ui/code-block/code-block';
import { LinkCardComponent } from '../../shared/ui/link-card/link-card';
import { LanguageService } from '../../core/i18n/language.service';

const HERO_CODE = `import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { RequestLockDirective, RequestLockMouseEvent } from 'ngx-request-lock';

@Component({
  imports: [RequestLockDirective],
  template: \`<button ngxRequestLock (click)="save($event)">Save</button>\`,
})
export class SaveButton {
  private readonly http = inject(HttpClient);

  protected save(event: RequestLockMouseEvent): void {
    this.http.post('/api/items', {}, { context: event.context }).subscribe();
  }
}`;

@Component({
  selector: 'ngx-home-page',
  imports: [
    RouterLink,
    TranslocoDirective,
    CodeBlockComponent,
    LinkCardComponent,
  ],
  template: `
    <article *transloco="let t" class="max-w-none">
      <header class="docs-home-hero mb-12">
        <div>
          <h1
            class="mb-4 text-3xl font-semibold text-slate-950 sm:text-[2.5rem] dark:text-slate-50"
          >
            {{ t('home.hero.title') }}
          </h1>

          <p
            class="max-w-prose text-base leading-relaxed text-slate-700 dark:text-slate-200"
            [innerHTML]="t('home.hero.intro')"
          ></p>

          <div class="mt-6 flex flex-wrap items-center gap-3">
            <a
              [routerLink]="language.path('/installation')"
              class="docs-entry"
              >{{ t('nav.installation') }}</a
            >
            <a
              [routerLink]="language.path('/')"
              fragment="api"
              class="docs-entry"
              >{{ t('nav.api') }}</a
            >
          </div>

          <div class="docs-home-example">
            <h2
              class="text-lg font-semibold text-slate-800 dark:text-slate-200"
            >
              {{ t('home.hero.exampleTitle') }}
            </h2>
            <p
              class="mt-2 text-sm text-slate-600 dark:text-slate-400"
              [innerHTML]="t('home.install.note')"
            ></p>
            <a
              [routerLink]="language.path('/directive-usage')"
              fragment="save-demo"
              class="mt-2 inline-block text-sm font-semibold text-sky-900 underline underline-offset-4 hover:text-sky-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-800 dark:text-sky-300 dark:hover:text-sky-200 dark:focus-visible:outline-sky-300"
              >{{ t('home.hero.exampleLink') }}</a
            >
            <ngx-code-block
              [code]="heroCode"
              language="typescript"
              [lineNumbers]="false"
            />
          </div>
        </div>
      </header>

      <section aria-labelledby="api" class="mb-12">
        <h2
          id="api"
          tabindex="-1"
          class="mb-4 scroll-mt-24 text-2xl font-semibold"
        >
          {{ t('nav.api') }}
        </h2>
        <dl class="divide-y divide-slate-300 dark:divide-slate-700">
          @for (group of apiGroups; track group.title) {
            <div class="grid gap-2 py-3 lg:grid-cols-[12rem_1fr]">
              <dt class="text-sm font-semibold py-2">{{ t(group.title) }}</dt>
              <dd class="flex flex-wrap gap-x-5 gap-y-1">
                @for (entry of group.entries; track entry.symbol) {
                  <a
                    [routerLink]="language.path(entry.route)"
                    [fragment]="entry.anchor"
                    class="py-2 font-mono text-sm text-sky-800 underline underline-offset-4 hover:text-sky-950 dark:text-sky-300 dark:hover:text-sky-100"
                    >{{ entry.symbol }}</a
                  >
                }
              </dd>
            </div>
          }
        </dl>
      </section>
      <section class="mb-12">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {{ t('home.install.title') }}
          </h2>
        </div>
        <div class="max-w-2xl">
          <ngx-code-block
            code="npm install ngx-request-lock"
            language="bash"
            [lineNumbers]="false"
          />
        </div>
      </section>

      <section>
        <div class="mb-6">
          <h2 class="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {{ t('home.startHere.title') }}
          </h2>
          <p class="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {{ t('home.startHere.description') }}
          </p>
        </div>

        <div class="docs-home-index">
          <ngx-link-card
            [title]="t('home.cards.problem.title')"
            [description]="t('home.cards.problem.description')"
            route="/problem"
          />
          <ngx-link-card
            [title]="t('home.cards.architecture.title')"
            [description]="t('home.cards.architecture.description')"
            route="/architecture"
          />
          <ngx-link-card
            [title]="t('home.cards.installation.title')"
            [description]="t('home.cards.installation.description')"
            route="/installation"
          />
          <ngx-link-card
            [title]="t('home.cards.directiveUsage.title')"
            [description]="t('home.cards.directiveUsage.description')"
            route="/directive-usage"
          />
          <ngx-link-card
            [title]="t('home.cards.flowLock.title')"
            [description]="t('home.cards.flowLock.description')"
            route="/flow-lock"
          />
        </div>
      </section>
    </article>
  `,
})
export default class HomePage {
  protected readonly language = inject(LanguageService);
  protected readonly apiGroups = [
    {
      title: 'home.api.setup',
      entries: [
        {
          symbol: 'provideRequestLock',
          route: '/installation',
          anchor: 'provider',
        },
        {
          symbol: 'createRequestLockContext',
          route: '/installation',
          anchor: 'request-context',
        },
      ],
    },
    {
      title: 'home.api.controls',
      entries: [
        {
          symbol: 'ngxRequestLock',
          route: '/installation',
          anchor: 'directive',
        },
        {
          symbol: 'injectRequestLock',
          route: '/directive-usage',
          anchor: 'custom',
        },
        {
          symbol: 'ngxRequestLockGroup',
          route: '/directive-usage',
          anchor: 'group',
        },
        {
          symbol: 'ngxRequestLockForm',
          route: '/flow-lock',
          anchor: 'locked-submit',
        },
      ],
    },
    {
      title: 'home.api.state',
      entries: ['locked()', 'pending()', 'pendingCount()', 'context()'].map(
        (symbol) => ({ symbol, route: '/directive-usage', anchor: 'read' }),
      ),
    },
    {
      title: 'home.api.flows',
      entries: [
        { symbol: 'requestId', route: '/flow-lock', anchor: 'shared-id' },
        { symbol: 'track()', route: '/flow-lock', anchor: 'poll' },
        { symbol: 'lockWhenPending', route: '/flow-lock', anchor: 'multi' },
        { symbol: 'isAnyPending()', route: '/flow-lock', anchor: 'multi' },
      ],
    },
  ];
  protected readonly heroCode = HERO_CODE;
}
