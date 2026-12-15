import { Component } from '@angular/core';
import { TranslocoDirective, translateSignal } from '@jsverse/transloco';
import { CalloutComponent } from '../../shared/ui/callout/callout';
import { CodeExampleComponent } from '../../shared/ui/code-example/code-example';
import { SectionHeadingComponent } from '../../shared/ui/section-heading/section-heading';
import { FlowLockDemo, InFlightVariantDemo } from '../examples/demos';

const FLOW_LOCK_CODE = `import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  RequestLockDirective,
  createRequestLockContext,
} from 'ngx-request-lock';

@Component({
  selector: 'ngx-post-flow',
  imports: [RequestLockDirective],
  template: \`
    <button
      ngxRequestLock
      [requestId]="flowId()"
      type="button"
      (click)="save()"
    >
      Save
    </button>

    <button
      ngxRequestLock
      [requestId]="flowId()"
      type="button"
      (click)="reset()"
    >
      Refresh
    </button>
  \`,
})
export class PostFlow {
  private readonly http = inject(HttpClient);

  protected readonly flowId = signal(crypto.randomUUID());

  protected save(): void {
    const id = this.flowId();
    this.http
      .post('/api/posts', { title: 'hello' }, {
        context: createRequestLockContext(id),
      })
      .subscribe({
        next: () => this.refresh(id),
      });
  }

  protected reset(): void {
    this.refresh(this.flowId());
  }

  private refresh(id: string): void {
    this.http
      .get('/api/posts/1', { context: createRequestLockContext(id) })
      .subscribe();
  }
}`;

const FORM_REFRESH_CODE = `import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  RequestLockDirective,
  RequestLockService,
  createRequestLockContext,
} from 'ngx-request-lock';

@Component({
  selector: 'ngx-user-form',
  imports: [ReactiveFormsModule, RequestLockDirective],
  template: \`
    <form [formGroup]="form" (ngSubmit)="submit()">
      <label>Name <input formControlName="name" /></label>
      <label>Email <input formControlName="email" type="email" /></label>

      <button type="submit" [disabled]="form.invalid || pending()">
        Save
      </button>

      <button
        ngxRequestLock
        [requestId]="flowId"
        type="button"
        (click)="refresh()"
      >
        Refresh
      </button>
    </form>
  \`,
})
export class UserForm {
  private readonly http = inject(HttpClient);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: [''],
    email: ['', [Validators.required, Validators.email]],
  });

  protected readonly flowId = crypto.randomUUID();
  protected readonly pending = inject(RequestLockService).isPending(this.flowId);

  protected submit(): void {
    if (this.form.invalid || this.pending()) return;
    const id = this.flowId;

    this.http
      .post<{ id: number }>('/api/users', this.form.getRawValue(), {
        context: createRequestLockContext(id),
      })
      .subscribe({
        next: (user) => this.load(id, user.id),
      });
  }

  protected refresh(): void {
    this.load(this.flowId, /* userId */ 1);
  }

  private load(id: string, userId: number): void {
    this.http
      .get(\`/api/users/\${userId}\`, {
        context: createRequestLockContext(id),
      })
      .subscribe();
  }
}`;

const IN_FLIGHT_CODE = `import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import {
  RequestLockDirective,
  RequestLockService,
  createRequestLockContext,
} from 'ngx-request-lock';

@Component({
  selector: 'ngx-post-panel',
  imports: [RequestLockDirective],
  template: \`
    <section
      class="panel"
      [class.is-busy]="isPending()"
      [attr.aria-busy]="isPending() ? 'true' : null"
    >
      <button
        ngxRequestLock
        [requestId]="flowId"
        type="button"
        (click)="load()"
      >
        Load
      </button>

      <button
        ngxRequestLock
        [requestId]="flowId"
        type="button"
        (click)="destroy()"
      >
        Delete
      </button>

      @if (isPending()) {
        <div class="overlay" aria-hidden="true">
          <span class="spinner"></span>
        </div>
      }
    </section>
  \`,
})
export class PostPanel {
  private readonly http = inject(HttpClient);
  protected readonly flowId = crypto.randomUUID();
  protected readonly isPending = inject(RequestLockService).isPending(this.flowId);

  protected load(): void {
    this.http
      .get('/api/posts/1', {
        context: createRequestLockContext(this.flowId),
      })
      .subscribe();
  }

  protected destroy(): void {
    this.http
      .delete('/api/posts/1', {
        context: createRequestLockContext(this.flowId),
      })
      .subscribe();
  }
}`;

@Component({
  selector: 'ngx-flow-lock-page',
  imports: [
    TranslocoDirective,
    CalloutComponent,
    CodeExampleComponent,
    SectionHeadingComponent,
    FlowLockDemo,
    InFlightVariantDemo,
  ],
  template: `
    <article *transloco="let t" class="max-w-none">
      <h1
        class="mb-4 text-3xl font-semibold text-slate-900 dark:text-slate-100"
      >
        {{ title() }}
      </h1>

      <p
        class="text-base text-slate-700 dark:text-slate-300"
        [innerHTML]="t('flowLock.intro')"
      ></p>

      <ngx-callout variant="tip">
        <p [innerHTML]="t('shared.tipConfig')"></p>
      </ngx-callout>

      <ngx-section-heading anchor="shared-id">
        {{ t('flowLock.sharedFlow.title') }}
      </ngx-section-heading>

      <p
        class="text-slate-700 dark:text-slate-300"
        [innerHTML]="t('flowLock.sharedFlow.text')"
      ></p>

      <ngx-callout variant="tip">
        <p [innerHTML]="t('flowLock.sharedFlow.tip')"></p>
      </ngx-callout>

      <ngx-code-example
        [code]="flowLockCode"
        language="typescript"
        [title]="t('shared.code.flow')"
      />

      <section
        class="my-6 rounded-lg border border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/40"
        role="group"
        [attr.aria-label]="t('shared.liveDemoAriaLabel')"
      >
        <p
          class="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
        >
          {{ t('shared.liveDemo') }}
        </p>
        <ngx-flow-lock-demo />
      </section>

      <ul
        class="list-disc space-y-2 pl-6 text-slate-700 dark:text-slate-300"
        [innerHTML]="t('flowLock.sharedFlow.bullets')"
      ></ul>

      <ngx-section-heading anchor="form-refresh" level="h3">
        {{ t('flowLock.formRefresh.title') }}
      </ngx-section-heading>

      <p
        class="text-slate-700 dark:text-slate-300"
        [innerHTML]="t('flowLock.formRefresh.text')"
      ></p>

      <ngx-code-example
        [code]="formRefreshCode"
        language="typescript"
        [title]="t('shared.code.reload')"
      />

      <ngx-section-heading>
        {{ t('flowLock.inFlight.title') }}
      </ngx-section-heading>

      <p
        class="text-slate-700 dark:text-slate-300"
        [innerHTML]="t('flowLock.inFlight.text')"
      ></p>

      <ngx-code-example
        [code]="inFlightCode"
        language="typescript"
        [title]="t('shared.code.panel')"
      />

      <section
        class="my-6 rounded-lg border border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/40"
        role="group"
        [attr.aria-label]="t('shared.liveDemoAriaLabel')"
      >
        <p
          class="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
        >
          {{ t('shared.liveDemo') }}
        </p>
        <ngx-in-flight-variant-demo />
      </section>

      <ul
        class="list-disc space-y-2 pl-6 text-slate-700 dark:text-slate-300"
        [innerHTML]="t('flowLock.inFlight.bullets')"
      ></ul>

      <ngx-callout variant="note">
        <p [innerHTML]="t('flowLock.inFlight.note')"></p>
      </ngx-callout>

      <ngx-section-heading>
        {{ t('flowLock.why.title') }}
      </ngx-section-heading>

      <p
        class="text-slate-700 dark:text-slate-300"
        [innerHTML]="t('flowLock.why.intro')"
      ></p>

      <ul
        class="list-disc space-y-2 pl-6 text-slate-700 dark:text-slate-300"
        [innerHTML]="t('flowLock.why.bullets')"
      ></ul>
    </article>
  `,
})
export default class FlowLockPage {
  protected readonly title = translateSignal('flowLock.heading');
  protected readonly flowLockCode = FLOW_LOCK_CODE;
  protected readonly formRefreshCode = FORM_REFRESH_CODE;
  protected readonly inFlightCode = IN_FLIGHT_CODE;
}
