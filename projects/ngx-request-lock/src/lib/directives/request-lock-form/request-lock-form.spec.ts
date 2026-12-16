import {
  HttpClient,
  HttpContext,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Component, signal, viewChildren } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RequestLockFormDirective } from './request-lock-form';
import { RequestLockService } from '../../core/services/request-lock-service/request-lock-service';
import { requestLockInterceptor } from '../../core/interceptors/request-lock-interceptor/request-lock-interceptor';
import { REQUEST_LOCK_ID } from '../../core/tokens/request-lock-token';

@Component({
  imports: [RequestLockFormDirective],
  template: ` <form
      ngxRequestLockForm
      [requestId]="id()"
      [invalid]="invalid()"
      #lock="requestLockForm"
    >
      <button type="submit" [disabled]="invalid() || lock.pending()">
        Save
      </button>
    </form>
    <form ngxRequestLockForm requestId="save"></form>`,
})
class FormHost {
  readonly id = signal('save');
  readonly invalid = signal(false);
  readonly locks = viewChildren(RequestLockFormDirective);
}

function setup(id = 'save') {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([requestLockInterceptor])),
      provideHttpClientTesting(),
    ],
  });
  const fixture = TestBed.createComponent(FormHost);
  const host = fixture.componentInstance;
  host.id.set(id);
  fixture.detectChanges();
  const root: HTMLElement = fixture.nativeElement;
  const [first, second] = root.querySelectorAll('form');
  const [a, b] = host.locks();
  const submit = vi.fn<(context: HttpContext) => void>();
  a.lockedSubmit.subscribe(submit);
  b.lockedSubmit.subscribe(submit);
  return { fixture, host, first, second, a, b, submit };
}

describe('RequestLockFormDirective', () => {
  it('prevents native submission, invalid sends, synchronous duplicates and reentry', async () => {
    const { host, fixture, first, submit } = setup();
    host.invalid.set(true);
    fixture.detectChanges();
    const event = new Event('submit', { cancelable: true, bubbles: true });
    first.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(submit).not.toHaveBeenCalled();
    host.invalid.set(false);
    fixture.detectChanges();
    submit.mockImplementationOnce(() => first.requestSubmit());
    first.requestSubmit();
    first.requestSubmit();
    expect(submit).toHaveBeenCalledTimes(1);
    await Promise.resolve();
    first.requestSubmit();
    expect(submit).toHaveBeenCalledTimes(2);
  });

  it('blocks both forms until completion and allows resubmission after an error', async () => {
    const { first, second, submit, a, b } = setup();
    const http = TestBed.inject(HttpClient);
    const mock = TestBed.inject(HttpTestingController);
    submit.mockImplementation((context) =>
      http.post('/save', {}, { context }).subscribe({ error: () => undefined }),
    );
    first.requestSubmit();
    const req = mock.expectOne('/save');
    expect(req.request.context.get(REQUEST_LOCK_ID)).toBe('save');
    expect(a.pending()).toBe(true);
    expect(b.pending()).toBe(true);
    await Promise.resolve();
    first.requestSubmit();
    second.requestSubmit();
    expect(submit).toHaveBeenCalledTimes(1);
    mock.expectNone('/save');
    req.flush(null, { status: 500, statusText: 'Failed' });
    expect(b.pending()).toBe(false);
    second.requestSubmit();
    expect(submit).toHaveBeenCalledTimes(2);
    mock.expectOne('/save').flush({});
    expect(a.pending()).toBe(false);
    mock.verify();
  });

  it('rejects empty IDs and never reuses a previous context', () => {
    const { host, fixture, a, first, submit } = setup('');
    const service = TestBed.inject(RequestLockService);
    first.requestSubmit();
    expect(submit).not.toHaveBeenCalled();
    host.id.set('a');
    fixture.detectChanges();
    service.start('a');
    expect(a.pending()).toBe(true);
    host.id.set('  ');
    fixture.detectChanges();
    service.start('');
    expect(a.pending()).toBe(false);
    expect(a.context().get(REQUEST_LOCK_ID)).toBeNull();
    first.requestSubmit();
    expect(submit).not.toHaveBeenCalled();
    host.id.set('b');
    fixture.detectChanges();
    first.requestSubmit();
    expect(submit.mock.calls[0][0].get(REQUEST_LOCK_ID)).toBe('b');
    expect(service.pendingCount('a')()).toBe(1);
    expect(service.pendingCount('b')()).toBe(0);
    service.end('a');
    service.end('');
  });
});
