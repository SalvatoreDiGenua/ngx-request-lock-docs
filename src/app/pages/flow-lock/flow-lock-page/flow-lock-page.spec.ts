import { Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Subject } from 'rxjs';
import {
  RequestLockService,
  requestLockInterceptor,
  createRequestLockContext,
} from 'ngx-request-lock';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import en from '../../../../../public/i18n/en.json';
import italian from '../../../../../public/i18n/it.json';
import { RequestLockFormDemo } from './flow-lock-page';

describe('RequestLockFormDemo', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        RequestLockFormDemo,
        TranslocoTestingModule.forRoot({
          langs: { en, it: italian },
          translocoConfig: { defaultLang: 'en', availableLangs: ['en', 'it'] },
          preloadLangs: true,
        }),
      ],
    });
  });

  it('counts accepted submissions only, including repeated requestSubmit calls', async () => {
    const fixture = TestBed.createComponent(RequestLockFormDemo);
    fixture.detectChanges();
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const form = root.querySelector('form')!;
    const counter = root.querySelector('strong')!;
    const end = root.querySelector<HTMLButtonElement>('[data-end]')!;
    expect(end.form).toBeNull();
    form.requestSubmit();
    await fixture.whenStable();
    form.requestSubmit();
    fixture.detectChanges();
    expect(counter.textContent).toBe('1');
    end.click();
    fixture.detectChanges();
    form.requestSubmit();
    fixture.detectChanges();
    expect(counter.textContent).toBe('2');
  });

  it('ignores a second start and balances only its own operation on navigation', async () => {
    const service = TestBed.inject(RequestLockService);
    const count = service.pendingCount('docs-submit');
    for (const manual of [false, true]) {
      const fixture = TestBed.createComponent(RequestLockFormDemo);
      fixture.detectChanges();
      await fixture.whenStable();
      const root: HTMLElement = fixture.nativeElement;
      const start = root.querySelector<HTMLButtonElement>('[data-start]')!;
      expect(count()).toBe(0);
      start.click();
      start.click();
      fixture.detectChanges();
      expect(count()).toBe(1);
      if (manual) {
        root.querySelector<HTMLButtonElement>('[data-end]')!.click();
        expect(count()).toBe(0);
        service.start('docs-submit');
      }
      fixture.destroy();
      expect(count()).toBe(manual ? 1 : 0);
      if (manual) service.end('docs-submit');
    }
  });
});

@Component({
  imports: [ReactiveFormsModule],
  template: ` <form [formGroup]="form" (ngSubmit)="save()">
    <button
      type="submit"
      [disabled]="form.invalid || form.pending || pending()"
    >
      Save
    </button>
  </form>`,
})
class AsyncValidationHost {
  readonly check = new Subject<null>();
  readonly form = new FormGroup({
    name: new FormControl('Alex', [], () => this.check),
  });
  readonly pending = inject(RequestLockService).isPending('save');
  private readonly http = inject(HttpClient);
  save() {
    if (this.form.invalid || this.form.pending || this.pending()) return;
    this.http
      .post('/save', {}, { context: createRequestLockContext('save') })
      .subscribe();
  }
}
it('guards ngSubmit while validation is pending and while saving', () => {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([requestLockInterceptor])),
      provideHttpClientTesting(),
    ],
  });
  const fixture = TestBed.createComponent(AsyncValidationHost);
  fixture.detectChanges();
  const form: HTMLFormElement = fixture.nativeElement.querySelector('form');
  const mock = TestBed.inject(HttpTestingController);
  expect(form.querySelector('button')?.disabled).toBe(true);
  form.requestSubmit();
  mock.expectNone('/save');
  fixture.componentInstance.check.next(null);
  fixture.componentInstance.check.complete();
  fixture.detectChanges();
  expect(form.querySelector('button')?.disabled).toBe(false);
  form.requestSubmit();
  form.requestSubmit();
  mock.expectOne('/save').flush({});
  mock.verify();
});

@Component({
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="save()">
      <input formControlName="name" />
      <button type="submit" [disabled]="pending()">Save</button>
    </form>
  `,
})
class SubmitValidationHost {
  readonly form = new FormGroup({
    name: new FormControl('', {
      validators: Validators.required,
      updateOn: 'submit',
    }),
  });
  readonly pending = inject(RequestLockService).isPending('save');
  readonly accepted = vi.fn();
  save() {
    if (this.form.invalid || this.form.pending || this.pending()) return;
    this.accepted(this.form.value.name);
  }
}

it('allows the first submit to synchronize deferred values before checking validity', () => {
  const fixture = TestBed.createComponent(SubmitValidationHost);
  fixture.detectChanges();
  const host = fixture.componentInstance;
  const root: HTMLElement = fixture.nativeElement;
  const input = root.querySelector('input')!;
  const button = root.querySelector('button')!;
  button.click();
  expect(host.accepted).not.toHaveBeenCalled();
  input.value = 'Alex';
  input.dispatchEvent(new Event('input'));
  fixture.detectChanges();
  expect(host.form.invalid).toBe(true);
  expect(button.disabled).toBe(false);
  button.click();
  expect(host.accepted).toHaveBeenCalledExactlyOnceWith('Alex');
  TestBed.inject(RequestLockService).start('save');
  fixture.detectChanges();
  expect(button.disabled).toBe(true);
});
