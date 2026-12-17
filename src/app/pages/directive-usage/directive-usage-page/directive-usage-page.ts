import { Component, signal } from '@angular/core';
import { RequestLockGroupDirective } from 'ngx-request-lock';
import { demoOperation } from '../../examples/demo-operation';
import { TranslocoDirective, translateSignal } from '@jsverse/transloco';
import { CalloutComponent } from '../../../shared/ui/callout/callout';
import { CodeExampleComponent } from '../../../shared/ui/code-example/code-example';
import { LinkCardComponent } from '../../../shared/ui/link-card/link-card';
import { SectionHeadingComponent } from '../../../shared/ui/section-heading/section-heading';
import {
  BasicDemo,
  DeleteDemo,
  FormDemo,
  LoadingCustomDemo,
  NativeClickDemo,
  PendingStateDemo,
  SaveDemo,
} from '../../examples/demos';

const NATIVE_CLICK_CODE = `import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  RequestLockDirective,
  RequestLockMouseEvent,
} from 'ngx-request-lock';

@Component({
  selector: 'app-ping',
  imports: [RequestLockDirective],
  template: \`<button ngxRequestLock (click)="ping($event)">Ping</button>\`,
})
export class Ping {
  private readonly http = inject(HttpClient);

  protected ping(event: RequestLockMouseEvent): void {
    this.http.get('/api/ping', { context: event.context }).subscribe();
  }
}`;

const BASIC_CODE = `import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  RequestLockDirective,
  createRequestLockContext,
} from 'ngx-request-lock';

@Component({
  selector: 'ngx-basic-example',
  imports: [RequestLockDirective],
  template: \`
    <button ngxRequestLock #lock="requestLock" (click)="ping(lock.requestId())">
      Ping
    </button>
  \`,
})
export class BasicExample {
  private readonly http = inject(HttpClient);

  protected ping(id: string): void {
    this.http
      .get('/api/ping', { context: createRequestLockContext(id) })
      .subscribe();
  }
}`;

const SAVE_CODE = `import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder } from '@angular/forms';
import {
  RequestLockDirective,
  createRequestLockContext,
} from 'ngx-request-lock';

@Component({
  selector: 'ngx-save-user',
  imports: [RequestLockDirective],
  template: \`
    <button ngxRequestLock #lock="requestLock" (click)="save(lock.requestId())">
      Save
    </button>
  \`,
})
export class SaveUser {
  private readonly http = inject(HttpClient);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: [''],
    email: [''],
  });

  protected save(id: string): void {
    this.http
      .post('/api/users', this.form.getRawValue(), {
        context: createRequestLockContext(id),
      })
      .subscribe();
  }
}`;

const DELETE_CODE = `import { Component, inject, input } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  RequestLockDirective,
  createRequestLockContext,
} from 'ngx-request-lock';

@Component({
  selector: 'ngx-delete-user',
  imports: [RequestLockDirective],
  template: \`
    <button
      ngxRequestLock
      #lock="requestLock"
      class="text-red-600"
      (click)="remove(lock.requestId())"
    >
      Delete
    </button>
  \`,
})
export class DeleteUser {
  private readonly http = inject(HttpClient);
  protected readonly userId = input.required<string>();

  protected remove(id: string): void {
    this.http
      .delete(\`/api/users/\${this.userId()}\`, {
        context: createRequestLockContext(id),
      })
      .subscribe();
  }
}`;

const FORM_CODE = `import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  RequestLockDirective,
  createRequestLockContext,
} from 'ngx-request-lock';

@Component({
  selector: 'ngx-signup-form',
  imports: [ReactiveFormsModule, RequestLockDirective],
  template: \`
    <form [formGroup]="form">
      <label>Email <input formControlName="email" type="email" /></label>
      <label>Password <input formControlName="password" type="password" /></label>

      <button
        ngxRequestLock
        #lock="requestLock"
        type="button"
        [disabled]="form.invalid"
        (click)="submit(lock.requestId())"
      >
        Sign up
      </button>
    </form>
  \`,
})
export class SignupForm {
  private readonly http = inject(HttpClient);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  protected submit(id: string): void {
    if (this.form.invalid) return;

    this.http
      .post('/api/signup', this.form.getRawValue(), {
        context: createRequestLockContext(id),
      })
      .subscribe();
  }
}`;

const PENDING_STATE_CODE = `import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  RequestLockDirective,
  createRequestLockContext,
} from 'ngx-request-lock';

@Component({
  selector: 'ngx-pending-save',
  imports: [RequestLockDirective],
  template: \`
    <button
      ngxRequestLock
      #lock="requestLock"
      type="button"
      [attr.aria-busy]="lock.pending() ? 'true' : null"
      (click)="save(lock.requestId())"
    >
      @if (lock.pending()) {
        <span class="spinner" aria-hidden="true"></span>
        <span>Saving...</span>
      } @else {
        <span>Save</span>
      }
    </button>
  \`,
})
export class PendingSave {
  private readonly http = inject(HttpClient);
  protected save(id: string): void {
    this.http
      .post('/api/users', {}, { context: createRequestLockContext(id) })
      .subscribe();
  }
}`;

const CUSTOM_DIRECTIVE_CODE = `import { Directive, Renderer2, inject } from '@angular/core';
import { RequestLockDirective } from 'ngx-request-lock';

/**
 * Docs-app-only example.
 * Keep the native button lock and add a spinner.
 */
@Directive({
  selector: '[ngxLoadingRequestLock]',
  exportAs: 'loadingRequestLock',
})
export class LoadingRequestLockDirective extends RequestLockDirective {
  private readonly localRenderer = inject(Renderer2);
  private spinner: HTMLElement | null = null;

  protected override setBlockStatus(): void {
    super.setBlockStatus();
    if (!this.button) return;

    if (this.isBlocked) {
      this.localRenderer.setAttribute(this.button, 'aria-busy', 'true');
      this.localRenderer.addClass(this.button, 'ngx-lock-loading');
      this.attachSpinner();
      return;
    }

    this.localRenderer.removeAttribute(this.button, 'aria-busy');
    this.localRenderer.removeClass(this.button, 'ngx-lock-loading');
    this.detachSpinner();
  }

  private attachSpinner(): void {
    if (this.spinner || !this.button) return;
    const el = this.localRenderer.createElement('span') as HTMLElement;
    this.localRenderer.addClass(el, 'ngx-lock-spinner');
    this.localRenderer.setAttribute(el, 'aria-hidden', 'true');
    this.localRenderer.appendChild(this.button, el);
    this.spinner = el;
  }

  private detachSpinner(): void {
    if (!this.spinner || !this.button) return;
    this.localRenderer.removeChild(this.button, this.spinner);
    this.spinner = null;
  }
}`;

const CUSTOM_USAGE_CODE = `import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { createRequestLockContext } from 'ngx-request-lock';
import { LoadingRequestLockDirective } from './loading-request-lock.directive';

@Component({
  selector: 'ngx-fancy-save',
  imports: [LoadingRequestLockDirective],
  template: \`
    <button
      ngxLoadingRequestLock
      #lock="loadingRequestLock"
      (click)="save(lock.requestId())"
    >
      <span>Save</span>
    </button>
  \`,
})
export class FancySave {
  private readonly http = inject(HttpClient);

  protected save(id: string): void {
    this.http
      .post('/api/users', {}, { context: createRequestLockContext(id) })
      .subscribe();
  }
}`;

const CUSTOM_STYLE_CODE = `/* consumer styles */
.ngx-lock-loading {
  position: relative;
  cursor: not-allowed;
  opacity: 0.75;
  pointer-events: none;
}

.ngx-lock-spinner {
  display: inline-block;
  width: 0.9em;
  height: 0.9em;
  margin-left: 0.5em;
  border-radius: 9999px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  animation: ngx-lock-spin 0.6s linear infinite;
}

@keyframes ngx-lock-spin {
  to { transform: rotate(360deg); }
}`;

@Component({
  selector: 'ngx-request-lock-group-demo',
  imports: [RequestLockGroupDirective, TranslocoDirective],
  template: ` <section
    *transloco="let t; prefix: 'groupDemo'"
    class="my-6 rounded-xl border border-slate-300 p-4 sm:p-5 dark:border-slate-700"
    [attr.aria-label]="t('title')"
  >
    <p class="mb-3 text-sm text-slate-700 dark:text-slate-300">
      {{ t('try') }}
    </p>
    <fieldset ngxRequestLockGroup requestId="docs-group" manageAriaBusy>
      <legend
        class="flex w-full items-center justify-between gap-3 font-semibold"
      >
        {{ t('title') }}
        <button
          type="button"
          class="min-h-11 cursor-pointer text-sm text-sky-800 underline underline-offset-4 dark:text-sky-300"
          [attr.aria-expanded]="hint()"
          (click)="hint.set(!hint())"
        >
          {{ t('why') }}
        </button>
      </legend>
      @if (hint()) {
        <p class="mb-3 text-sm">{{ t('hint') }}</p>
      }
      <div class="grid gap-3 text-sm sm:grid-cols-2">
        <label
          >{{ t('name')
          }}<input
            class="mt-1 block min-h-11 w-full rounded-md border border-slate-500 bg-white px-3 text-base disabled:bg-slate-200 disabled:text-slate-600 dark:bg-slate-900 dark:disabled:bg-slate-800 dark:disabled:text-slate-300"
            value="Alex"
        /></label>
        <label
          >{{ t('reference')
          }}<input
            class="mt-1 block min-h-11 w-full rounded-md border border-slate-500 bg-white px-3 text-base disabled:bg-slate-200 disabled:text-slate-600 dark:bg-slate-900 dark:disabled:bg-slate-800 dark:disabled:text-slate-300"
            value="PR-101"
            disabled
        /></label>
      </div>
    </fieldset>
    <div class="mt-4 flex flex-wrap items-center gap-3">
      <button
        data-start
        type="button"
        class="min-h-11 cursor-pointer rounded-lg bg-sky-800 px-4 text-sm font-semibold text-white hover:bg-sky-900 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-sky-300 dark:text-slate-950 dark:hover:bg-sky-200"
        [disabled]="demo.active()"
        (click)="demo.start()"
      >
        {{ t('start') }}
      </button>
      <button
        data-end
        type="button"
        class="min-h-11 cursor-pointer rounded-lg border border-slate-400 px-4 text-sm font-semibold hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-slate-800"
        [disabled]="!demo.active()"
        (click)="demo.end()"
      >
        {{ t('end') }}
      </button>
      <span role="status" class="text-sm">{{
        t(demo.active() ? 'busy' : 'idle')
      }}</span>
    </div>
  </section>`,
})
export class RequestLockGroupDemo {
  protected readonly demo = demoOperation('docs-group');
  protected readonly hint = signal(false);
}

@Component({
  selector: 'ngx-directive-usage-page',
  imports: [
    RequestLockGroupDemo,
    TranslocoDirective,
    CalloutComponent,
    CodeExampleComponent,
    LinkCardComponent,
    SectionHeadingComponent,
    NativeClickDemo,
    BasicDemo,
    SaveDemo,
    DeleteDemo,
    FormDemo,
    PendingStateDemo,
    LoadingCustomDemo,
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
        [innerHTML]="t('directiveUsage.intro')"
      ></p>

      <ngx-callout variant="tip">
        <p [innerHTML]="t('shared.tipConfig')"></p>
      </ngx-callout>

      <ngx-section-heading>
        {{ t('directiveUsage.nativeClick.title') }}
      </ngx-section-heading>

      <p
        class="text-slate-700 dark:text-slate-300"
        [innerHTML]="t('directiveUsage.nativeClick.text')"
      ></p>

      <ngx-code-example
        [code]="nativeClickCode"
        language="typescript"
        title="RequestLockMouseEvent"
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
        <ngx-native-click-demo />
      </section>

      <ul
        class="list-disc space-y-2 pl-6 text-slate-700 dark:text-slate-300"
        [innerHTML]="t('directiveUsage.nativeClick.bullets')"
      ></ul>

      <ngx-section-heading>
        {{ t('directiveUsage.basic.title') }}
      </ngx-section-heading>

      <p
        class="text-slate-700 dark:text-slate-300"
        [innerHTML]="t('directiveUsage.basic.text')"
      ></p>

      <ngx-code-example [code]="basicCode" language="typescript" />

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
        <ngx-basic-demo />
      </section>

      <ul
        class="list-disc space-y-2 pl-6 text-slate-700 dark:text-slate-300"
        [innerHTML]="t('directiveUsage.basic.bullets')"
      ></ul>

      <ngx-section-heading>
        {{ t('directiveUsage.crud.title') }}
      </ngx-section-heading>

      <p class="text-slate-700 dark:text-slate-300">
        {{ t('directiveUsage.crud.text') }}
      </p>

      <ngx-code-example
        [code]="saveCode"
        language="typescript"
        [title]="t('shared.code.save')"
      />

      <section
        id="save-demo"
        tabindex="-1"
        class="my-6 scroll-mt-24 rounded-lg border border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/40"
        role="group"
        [attr.aria-label]="t('shared.liveDemoAriaLabel')"
      >
        <p
          class="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
        >
          {{ t('shared.liveDemo') }}
        </p>
        <p class="mb-3 text-sm">{{ t('directiveUsage.saveTry') }}</p>
        <ngx-save-demo />
      </section>

      <ngx-code-example
        [code]="deleteCode"
        language="typescript"
        [title]="t('shared.code.remove')"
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
        <ngx-delete-demo />
      </section>

      <ngx-code-example
        [code]="formCode"
        language="typescript"
        [title]="t('shared.code.form')"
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
        <ngx-form-demo />
      </section>

      <ngx-callout variant="note">
        <p [innerHTML]="t('directiveUsage.formNote')"></p>
      </ngx-callout>

      <ngx-section-heading anchor="pending-state">
        {{ t('directiveUsage.pending.title') }}
      </ngx-section-heading>

      <p
        class="text-slate-700 dark:text-slate-300"
        [innerHTML]="t('directiveUsage.pending.text')"
      ></p>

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
        <ngx-pending-state-demo />
      </section>

      <ngx-code-example
        [code]="pendingStateCode"
        language="typescript"
        [title]="t('shared.code.pending')"
      />

      <ul
        class="list-disc space-y-2 pl-6 text-slate-700 dark:text-slate-300"
        [innerHTML]="t('directiveUsage.pending.bullets')"
      ></ul>

      <ngx-callout variant="tip">
        <p [innerHTML]="t('directiveUsage.pending.tip')"></p>
      </ngx-callout>

      <ngx-section-heading anchor="read">{{
        t('advanced.readTitle')
      }}</ngx-section-heading>
      <p
        class="text-slate-700 dark:text-slate-300"
        [innerHTML]="t('advanced.read')"
      ></p>
      <ngx-code-example [code]="readCode" language="html" />
      <ngx-section-heading anchor="custom" level="h3">{{
        t('advanced.customTitle')
      }}</ngx-section-heading>
      <p
        class="text-slate-700 dark:text-slate-300"
        [innerHTML]="t('advanced.custom')"
      ></p>
      <ngx-code-example [code]="customCode" language="typescript" />
      <ngx-section-heading>
        {{ t('directiveUsage.custom.title') }}
      </ngx-section-heading>

      <p
        class="text-slate-700 dark:text-slate-300"
        [innerHTML]="t('directiveUsage.custom.text')"
      ></p>

      <ngx-callout variant="info">
        <p [innerHTML]="t('directiveUsage.custom.info')"></p>
      </ngx-callout>

      <ngx-code-example
        [code]="customDirectiveCode"
        language="typescript"
        title="LoadingRequestLockDirective"
      />

      <p class="text-slate-700 dark:text-slate-300">
        {{ t('directiveUsage.custom.usageText') }}
      </p>

      <ngx-code-example
        [code]="customUsageCode"
        language="typescript"
        [title]="t('shared.code.usage')"
      />

      <ngx-code-example
        [code]="customStyleCode"
        language="css"
        [title]="t('shared.code.styles')"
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
        <ngx-loading-custom-demo />
      </section>

      <ngx-callout variant="warning">
        <p [innerHTML]="t('directiveUsage.custom.warning')"></p>
      </ngx-callout>

      <ngx-section-heading anchor="group">{{
        t('groupDemo.heading')
      }}</ngx-section-heading>
      <p
        class="text-slate-700 dark:text-slate-300"
        [innerHTML]="t('groupDemo.text')"
      ></p>
      <ngx-code-example [code]="groupCode" language="html" />
      <ngx-request-lock-group-demo />
      <ngx-section-heading>
        {{ t('directiveUsage.next.title') }}
      </ngx-section-heading>

      <div class="grid gap-4 sm:grid-cols-2">
        <ngx-link-card
          [title]="t('directiveUsage.next.flowLockTitle')"
          [description]="t('directiveUsage.next.flowLockDesc')"
          route="/flow-lock"
        />
      </div>
    </article>
  `,
})
export default class DirectiveUsagePage {
  protected readonly readCode = `<button type="button" ngxRequestLock requestId="save"
        #lock="requestLock" (click)="save(lock.context())">
  @if (lock.pending()) {
    Saving ({{ lock.pendingCount() }})
  } @else {
    Save
  }
</button>`;
  protected readonly customCode = `import { Component, inject, input } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { injectRequestLock } from 'ngx-request-lock';

@Component({
  selector: 'app-save',
  template: \`
    <button type="button" [disabled]="invalid() || save.pending()"
            [attr.aria-busy]="save.pending()" (click)="submit()">
      Save
    </button>
  \`
})
export class Save {
  readonly invalid = input(false);
  protected readonly save = injectRequestLock('save');
  private readonly http = inject(HttpClient);

  protected submit() {
    this.http.post('/api/profile', {}, {
      context: this.save.context()
    }).subscribe();
  }
}`;
  protected readonly groupCode = `<fieldset ngxRequestLockGroup requestId="profile" manageAriaBusy>
  <legend>Profile</legend>
  <label>Name <input name="name" /></label>
</fieldset>
<button type="button" ngxRequestLock requestId="profile"
        (click)="save($event)">Save</button>`;
  protected readonly title = translateSignal('directiveUsage.heading');
  protected readonly nativeClickCode = NATIVE_CLICK_CODE;
  protected readonly basicCode = BASIC_CODE;
  protected readonly saveCode = SAVE_CODE;
  protected readonly deleteCode = DELETE_CODE;
  protected readonly formCode = FORM_CODE;
  protected readonly pendingStateCode = PENDING_STATE_CODE;
  protected readonly customDirectiveCode = CUSTOM_DIRECTIVE_CODE;
  protected readonly customUsageCode = CUSTOM_USAGE_CODE;
  protected readonly customStyleCode = CUSTOM_STYLE_CODE;
}
