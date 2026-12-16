import { Component, signal } from '@angular/core';
import { RequestLockFormDirective } from 'ngx-request-lock';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { demoOperation } from '../../examples/demo-operation';
import { TranslocoDirective, translateSignal } from '@jsverse/transloco';
import { CalloutComponent } from '../../../shared/ui/callout/callout';
import { CodeExampleComponent } from '../../../shared/ui/code-example/code-example';
import { SectionHeadingComponent } from '../../../shared/ui/section-heading/section-heading';
import { FlowLockDemo, InFlightVariantDemo } from '../../examples/demos';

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

      <button type="submit" [disabled]="form.invalid || form.pending || pending()">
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
    if (this.form.invalid || this.form.pending || this.pending()) return;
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
  selector: 'ngx-request-lock-form-demo',
  imports: [RequestLockFormDirective, ReactiveFormsModule, TranslocoDirective],
  template: ` <section
    *transloco="let t; prefix: 'submitDemo'"
    class="my-6 rounded-xl border border-slate-300 p-4 sm:p-5 dark:border-slate-700"
    [attr.aria-label]="t('title')"
  >
    <p class="mb-4 text-sm text-slate-700 dark:text-slate-300">
      {{ t('try') }}
    </p>
    <form
      #native
      [formGroup]="form"
      ngxRequestLockForm
      requestId="docs-submit"
      #lock="requestLockForm"
      [invalid]="form.invalid || form.pending"
      (lockedSubmit)="submit()"
    >
      <label class="text-sm font-semibold"
        >{{ t('name')
        }}<input
          class="mt-1 block min-h-11 w-full rounded-md border border-slate-500 bg-white px-3 text-base disabled:bg-slate-200 disabled:text-slate-600 dark:bg-slate-900 dark:disabled:bg-slate-800 dark:disabled:text-slate-300"
          formControlName="name"
          required
      /></label>
      <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
        <button
          data-start
          type="submit"
          class="min-h-11 cursor-pointer rounded-lg bg-sky-800 px-4 text-sm font-semibold text-white hover:bg-sky-900 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-sky-300 dark:text-slate-950 dark:hover:bg-sky-200"
          [disabled]="form.invalid || form.pending || lock.pending()"
        >
          {{ t('start') }}
        </button>
        <span role="status" class="text-sm"
          >{{ t('count') }} <strong>{{ emissions() }}</strong> ·
          {{ t(demo.active() ? 'busy' : 'idle') }}</span
        >
      </div>
    </form>
    <div class="mt-3 flex flex-wrap items-center gap-4">
      <button
        type="button"
        class="min-h-11 cursor-pointer rounded-lg border border-slate-400 px-4 text-sm font-semibold hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-slate-800"
        [disabled]="!demo.active()"
        data-end
        (click)="demo.end()"
      >
        {{ t('end') }}
      </button>
      <button
        type="button"
        class="min-h-11 cursor-pointer text-sm text-sky-800 underline underline-offset-4 dark:text-sky-300"
        (click)="native.requestSubmit()"
      >
        {{ t('retry') }}
      </button>
    </div>
  </section>`,
})
export class RequestLockFormDemo {
  protected readonly demo = demoOperation('docs-submit');
  protected readonly form = new FormGroup({
    name: new FormControl('Alex', Validators.required),
  });
  protected readonly emissions = signal(0);
  protected submit() {
    this.emissions.update((n) => n + 1);
    if (this.form.valid) this.demo.start();
  }
}

@Component({
  selector: 'ngx-flow-lock-page',
  imports: [
    RequestLockFormDemo,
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

      <ngx-section-heading anchor="poll">{{
        t('advanced.pollTitle')
      }}</ngx-section-heading>
      <p
        class="text-slate-700 dark:text-slate-300"
        [innerHTML]="t('advanced.poll')"
      ></p>
      <ngx-code-example [code]="pollCode" language="typescript" />
      <ngx-section-heading anchor="multi">{{
        t('advanced.multiTitle')
      }}</ngx-section-heading>
      <p
        class="text-slate-700 dark:text-slate-300"
        [innerHTML]="t('advanced.multi')"
      ></p>
      <ngx-code-example [code]="multiCode" language="html" />
      <ngx-section-heading anchor="locked-submit">{{
        t('submitDemo.title')
      }}</ngx-section-heading>
      <p
        class="text-slate-700 dark:text-slate-300"
        [innerHTML]="t('submitDemo.intro')"
      ></p>
      <ngx-code-example [code]="submitCode" language="typescript" />
      <ngx-request-lock-form-demo />
      <p
        class="text-slate-700 dark:text-slate-300"
        [innerHTML]="t('submitDemo.limits')"
      ></p>
      <ngx-section-heading anchor="form-refresh" level="h3">
        {{ t('flowLock.formRefresh.title') }}
      </ngx-section-heading>

      <p
        class="text-slate-700 dark:text-slate-300"
        [innerHTML]="t('flowLock.formRefresh.text')"
      ></p>

      <ngx-callout variant="tip">
        <p [innerHTML]="t('flowLock.formRefresh.deferred')"></p>
      </ngx-callout>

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
  protected readonly pollCode = `import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { exhaustMap, retry, takeWhile, timer } from 'rxjs';
import { RequestLockDirective, RequestLockService } from 'ngx-request-lock';

@Component({
  selector: 'app-report',
  imports: [RequestLockDirective],
  template: \`
    <button type="button" ngxRequestLock requestId="report"
            [maxLockDuration]="null" (click)="run()">
      Check report
    </button>
  \`
})
export class Report {
  private readonly http = inject(HttpClient);
  private readonly locks = inject(RequestLockService);
  private readonly report$ = timer(0, 2000).pipe(
    exhaustMap(() => this.http.get<{ ready: boolean }>('/api/report')),
    takeWhile(report => !report.ready, true),
    retry({ count: 2, delay: 1000 }),
    this.locks.track('report'),
    takeUntilDestroyed()
  );

  run() {
    this.report$.subscribe();
  }
}`;
  protected readonly multiCode = `<button type="button" ngxRequestLock requestId="save"
        [lockWhenPending]="['delete']" (click)="save($event)">
  Save
</button>
<button type="button" ngxRequestLock requestId="delete"
        [lockWhenPending]="['save']" (click)="remove($event)">
  Delete
</button>`;
  protected readonly submitCode = `import { Component, inject } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { RequestLockFormDirective } from 'ngx-request-lock';

@Component({
  selector: 'app-profile',
  imports: [RequestLockFormDirective],
  template: \`
    <form ngxRequestLockForm requestId="profile" #lock="requestLockForm"
          (lockedSubmit)="save(name.value, $event)">
      <label>Name <input #name required /></label>
      <button type="submit" [disabled]="lock.pending()">Save</button>
    </form>
  \`
})
export class Profile {
  private readonly http = inject(HttpClient);

  save(name: string, context: HttpContext) {
    this.http.post('/api/profile', { name }, { context }).subscribe();
  }
}`;
  protected readonly title = translateSignal('flowLock.heading');
  protected readonly flowLockCode = FLOW_LOCK_CODE;
  protected readonly formRefreshCode = FORM_REFRESH_CODE;
  protected readonly inFlightCode = IN_FLIGHT_CODE;
}
