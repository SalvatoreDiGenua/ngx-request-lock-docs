import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Component, inject, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestLockDirective, RequestLockMouseEvent } from './request-lock';
import { RequestLockService } from '../../core/services/request-lock-service/request-lock-service';
import { requestLockInterceptor } from '../../core/interceptors/request-lock-interceptor/request-lock-interceptor';
import { provideRequestLock } from '../../providers/provide-request-lock/provide-request-lock';
import { REQUEST_LOCK_ID } from '../../core/tokens/request-lock-token';

@Component({
  imports: [RequestLockDirective],
  template: `
    <button
      ngxRequestLock
      #lock="requestLock"
      [requestId]="idBinding"
      [disabled]="invalid()"
      [lockWhenPending]="dependencies()"
      [activationTimeout]="activation()"
      [maxLockDuration]="maximum()"
      type="button"
    >
      Click me
    </button>
  `,
})
class HostComponent {
  readonly invalid = signal(false);
  readonly dependencies = signal<readonly string[]>([]);
  readonly activation = signal<number | undefined>(undefined);
  readonly maximum = signal<number | null | undefined>(undefined);
  public idBinding: string | null = null;
  public readonly lock = viewChild.required(RequestLockDirective);
}

@Component({
  providers: [RequestLockService],
  imports: [RequestLockDirective],
  template: '<button ngxRequestLock requestId="save">Local</button>',
})
class LocalHostComponent {}

@Component({
  imports: [RequestLockDirective],
  template: `
    <div ngxRequestLock #lock="requestLock" [requestId]="'nested-flow'">
      <span>Wrapper</span>
      <button type="button">Inner</button>
    </div>
  `,
})
class WrapperHostComponent {
  public readonly lock = viewChild.required(RequestLockDirective);
}

@Component({
  imports: [RequestLockDirective],
  template: `
    <div ngxRequestLock #lock="requestLock" [requestId]="'no-button'">
      No button here
    </div>
  `,
})
class NoButtonHostComponent {
  public readonly lock = viewChild.required(RequestLockDirective);
}

@Component({
  imports: [RequestLockDirective],
  template: `
    <button ngxRequestLock #lock="requestLock" type="button">Click me</button>
  `,
})
class UnboundHostComponent {
  public readonly lock = viewChild.required(RequestLockDirective);
}

@Component({
  imports: [RequestLockDirective],
  template: `
    <button
      ngxRequestLock
      [requestId]="'event-flow'"
      [maxLockDuration]="maximum"
      (click)="save($event)"
      type="button"
    >
      Save
    </button>
  `,
})
class NativeEventHostComponent {
  maximum?: number;
  private readonly http = inject(HttpClient);

  public save(event: RequestLockMouseEvent): void {
    this.http.get('/api/ping', { context: event.context }).subscribe();
  }
}

function detect(fixture: ComponentFixture<unknown>): void {
  fixture.detectChanges();
}

describe('RequestLockDirective', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('generates a stable UUID when requestId is bound to null', () => {
    const fixture = TestBed.createComponent(HostComponent);
    detect(fixture);

    const id = fixture.componentInstance.lock().requestId();
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);

    // Re-render with same binding: id must remain stable
    detect(fixture);
    expect(fixture.componentInstance.lock().requestId()).toBe(id);
  });

  it('uses an explicit requestId binding when provided', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.idBinding = 'my-explicit-id';
    detect(fixture);

    expect(fixture.componentInstance.lock().requestId()).toBe('my-explicit-id');
  });

  it('regenerates a UUID when the binding is an empty string', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.idBinding = '';
    detect(fixture);

    const id = fixture.componentInstance.lock().requestId();
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });

  it('disables the host button on click and unlocks via the 500ms safety timeout when no request is tracked', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.idBinding = 'timeout-flow';
    detect(fixture);

    const button = fixture.nativeElement.querySelector(
      'button',
    ) as HTMLButtonElement;
    expect(button.hasAttribute('disabled')).toBe(false);

    button.click();
    expect(button.hasAttribute('disabled')).toBe(true);

    vi.advanceTimersByTime(500);
    detect(fixture);
    expect(button.hasAttribute('disabled')).toBe(false);
  });

  it('stays disabled while the service reports pending, then unlocks when the service ends', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.idBinding = 'service-flow';
    detect(fixture);

    const service = TestBed.inject(RequestLockService);
    const button = fixture.nativeElement.querySelector(
      'button',
    ) as HTMLButtonElement;

    button.click();
    service.start('service-flow');
    detect(fixture);
    expect(button.hasAttribute('disabled')).toBe(true);

    // 500 ms elapses: pending has been observed, so no unlock yet
    vi.advanceTimersByTime(500);
    detect(fixture);
    expect(button.hasAttribute('disabled')).toBe(true);

    service.end('service-flow');
    detect(fixture);
    expect(button.hasAttribute('disabled')).toBe(false);
  });

  it('unlocks unconditionally at the 10s ceiling even if the service never ends', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.idBinding = 'stuck-flow';
    detect(fixture);

    const service = TestBed.inject(RequestLockService);
    const button = fixture.nativeElement.querySelector(
      'button',
    ) as HTMLButtonElement;

    button.click();
    service.start('stuck-flow');
    detect(fixture);
    expect(button.hasAttribute('disabled')).toBe(true);

    vi.advanceTimersByTime(10_000);
    detect(fixture);
    expect(button.hasAttribute('disabled')).toBe(false);
  });

  function mount(id = 'save') {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.idBinding = id;
    detect(fixture);
    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    return { fixture, button };
  }

  it('starts a new 500 ms window after a previous tracked request', () => {
    const { fixture, button } = mount();
    const service = TestBed.inject(RequestLockService);
    button.click();
    service.start('save');
    detect(fixture);
    service.end('save');
    detect(fixture);
    button.click();
    vi.advanceTimersByTime(499);
    detect(fixture);
    expect(button.disabled).toBe(true);
    vi.advanceTimersByTime(1);
    detect(fixture);
    expect(button.disabled).toBe(false);
  });

  it('keeps the latest application disabled binding after a request', () => {
    const { fixture, button } = mount();
    const service = TestBed.inject(RequestLockService);
    button.click();
    service.start('save');
    detect(fixture);
    fixture.componentInstance.invalid.set(true);
    detect(fixture);
    service.end('save');
    detect(fixture);
    expect(button.disabled).toBe(true);
    fixture.componentInstance.invalid.set(false);
    detect(fixture);
    expect(button.disabled).toBe(false);
  });

  it('keeps the HTTP lock when the form becomes valid', () => {
    const { fixture, button } = mount();
    const service = TestBed.inject(RequestLockService);
    fixture.componentInstance.invalid.set(true);
    service.start('save');
    detect(fixture);
    fixture.componentInstance.invalid.set(false);
    detect(fixture);
    expect(button.disabled).toBe(true);
    service.end('save');
    detect(fixture);
    expect(button.disabled).toBe(false);
  });

  it('applies an existing lock as soon as the button mounts', () => {
    const service = TestBed.inject(RequestLockService);
    service.start('save');
    const { fixture, button } = mount();
    expect(button.disabled).toBe(true);
    service.end('save');
    detect(fixture);
    expect(button.disabled).toBe(false);
  });

  it('shares the click deadline across controls without resetting HTTP counts', () => {
    const source = mount();
    const peer = mount();
    const other = mount('other');
    const service = TestBed.inject(RequestLockService);
    source.button.click();
    service.start('save');
    service.start('other');
    TestBed.tick();
    vi.advanceTimersByTime(9999);
    expect(peer.button.disabled).toBe(true);
    expect(source.button.disabled).toBe(true);
    vi.advanceTimersByTime(1);
    TestBed.tick();
    expect(source.button.disabled).toBe(false);
    expect(peer.button.disabled).toBe(false);
    expect(mount().button.disabled).toBe(false);
    expect(other.button.disabled).toBe(true);
    expect(service.isPending('save')()).toBe(true);
    service.end('save');
    service.start('save');
    TestBed.tick();
    expect(peer.button.disabled).toBe(true);
  });

  it('isolates identical IDs in locally provided services', () => {
    const root = mount();
    const local = TestBed.createComponent(LocalHostComponent);
    const service = local.debugElement.injector.get(RequestLockService);
    service.start('save');
    TestBed.tick();
    expect(local.nativeElement.querySelector('button').disabled).toBe(true);
    expect(root.button.disabled).toBe(false);
    expect(TestBed.inject(RequestLockService).isPending('save')()).toBe(false);
  });

  it('rearms after expiry without losing earlier requests or overriding validation', () => {
    const source = mount();
    const peer = mount();
    const service = TestBed.inject(RequestLockService);
    const pending = service.isPending('save');
    source.button.click();
    service.start('save');
    peer.fixture.componentInstance.invalid.set(true);
    TestBed.tick();
    vi.advanceTimersByTime(10_000);
    TestBed.tick();
    expect(source.button.disabled).toBe(false);
    expect(peer.button.disabled).toBe(true);

    source.button.click();
    service.start('save');
    peer.fixture.componentInstance.invalid.set(false);
    service.end('save');
    vi.advanceTimersByTime(500);
    TestBed.tick();
    expect(pending()).toBe(true);
    expect(peer.button.disabled).toBe(true);
    service.end('save');
    TestBed.tick();
    expect(pending()).toBe(false);
    expect(peer.button.disabled).toBe(false);
  });

  it('locks peers during activation and cancels an abandoned wait', () => {
    const source = mount();
    const peer = mount();
    source.button.click();
    detect(peer.fixture);
    expect(peer.button.disabled).toBe(true);
    const duplicate = mount();
    duplicate.button.dispatchEvent(new MouseEvent('click'));
    duplicate.fixture.destroy();
    detect(peer.fixture);
    expect(peer.button.disabled).toBe(true);
    expect(TestBed.inject(RequestLockService).isPending('save')()).toBe(false);
    source.fixture.destroy();
    detect(peer.fixture);
    expect(peer.button.disabled).toBe(false);
  });

  it('keeps the original deadline after the source is destroyed during HTTP', () => {
    const source = mount();
    const peer = mount();
    source.button.click();
    vi.advanceTimersByTime(300);
    TestBed.inject(RequestLockService).start('save');
    source.fixture.destroy();
    vi.advanceTimersByTime(9699);
    detect(peer.fixture);
    expect(peer.button.disabled).toBe(true);
    vi.advanceTimersByTime(1);
    detect(peer.fixture);
    expect(peer.button.disabled).toBe(false);
  });

  it('keeps the original deadline if a peer clicks before HTTP starts', () => {
    const source = mount();
    const peer = mount();
    const service = TestBed.inject(RequestLockService);
    source.button.click();
    vi.advanceTimersByTime(300);
    const duplicate: RequestLockMouseEvent = new MouseEvent('click');
    peer.button.dispatchEvent(duplicate);
    expect(duplicate.context?.get(REQUEST_LOCK_ID)).toBe('save');
    vi.advanceTimersByTime(100);
    service.start('save');
    vi.advanceTimersByTime(9599);
    TestBed.tick();
    expect(peer.button.disabled).toBe(true);
    vi.advanceTimersByTime(1);
    TestBed.tick();
    expect(source.button.disabled).toBe(false);
    expect(peer.button.disabled).toBe(false);
    expect(service.pendingCount('save')()).toBe(1);
    service.end('save');
  });

  it('uses both configured defaults when only the merged pair is invalid', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRequestLock({ activationTimeout: 75, maxLockDuration: 250 }),
      ],
    });
    const { fixture, button } = mount();
    fixture.componentInstance.activation.set(250);
    detect(fixture);
    button.click();
    vi.advanceTimersByTime(75);
    detect(fixture);
    expect(button.disabled).toBe(false);
    button.click();
    const service = TestBed.inject(RequestLockService);
    service.start('save');
    vi.advanceTimersByTime(250);
    detect(fixture);
    expect(button.disabled).toBe(false);
    expect(service.pendingCount('save')()).toBe(1);
    service.end('save');
  });

  it.each([60000, null])(
    'keeps the first deadline %s across synthetic clicks and concurrent starts',
    (maximum) => {
      const a = mount(),
        b = mount();
      a.fixture.componentInstance.maximum.set(maximum);
      b.fixture.componentInstance.maximum.set(1);
      TestBed.tick();
      const service = TestBed.inject(RequestLockService);
      a.button.click();
      vi.advanceTimersByTime(300);
      const event: RequestLockMouseEvent = new MouseEvent('click');
      b.button.dispatchEvent(event);
      expect(event.context?.get(REQUEST_LOCK_ID)).toBe('save');
      vi.advanceTimersByTime(100);
      service.start('save');
      b.button.dispatchEvent(new MouseEvent('click'));
      service.start('save');
      service.end('save');
      vi.advanceTimersByTime(59599);
      TestBed.tick();
      expect(b.button.disabled).toBe(true);
      vi.advanceTimersByTime(1);
      TestBed.tick();
      expect(b.button.disabled).toBe(maximum === null);
      service.end('save');
      TestBed.tick();
      expect(b.button.disabled).toBe(false);
    },
  );

  it('distinguishes click state, validation and activity and follows changes of ID', () => {
    const { fixture, button } = mount();
    const host = fixture.componentInstance;
    const lock = host.lock();
    const service = TestBed.inject(RequestLockService);
    button.click();
    expect([lock.locked(), lock.pending(), lock.pendingCount()]).toEqual([
      true,
      false,
      0,
    ]);
    service.start('save');
    vi.advanceTimersByTime(10000);
    detect(fixture);
    expect([lock.locked(), lock.pending(), lock.pendingCount()]).toEqual([
      false,
      true,
      1,
    ]);
    const before = lock.context();
    host.idBinding = 'new';
    host.invalid.set(true);
    detect(fixture);
    expect(before.get(REQUEST_LOCK_ID)).toBe('save');
    expect(lock.context().get(REQUEST_LOCK_ID)).toBe('new');
    expect(lock.context()).not.toBe(lock.context());
    expect([
      lock.locked(),
      lock.pending(),
      lock.pendingCount(),
      button.disabled,
    ]).toEqual([false, false, 0, true]);
  });

  it('captures dependencies during binding even while the local lock short-circuits the read', () => {
    const { fixture, button } = mount();
    const service = TestBed.inject(RequestLockService);
    service.start('save');
    service.start('delete');
    const ids = ['delete'];
    fixture.componentInstance.dependencies.set(ids);
    detect(fixture);
    ids.length = 0;
    service.end('save');
    detect(fixture);
    expect(button.disabled).toBe(true);
    fixture.componentInstance.dependencies.set([]);
    detect(fixture);
    expect(button.disabled).toBe(false);
    service.end('delete');
  });

  it('observes external counts without transitive or reciprocal UI locks', () => {
    const save = mount(),
      remove = mount('delete'),
      other = mount('print');
    const deps = ['delete', 'delete', 'save', ''];
    save.fixture.componentInstance.dependencies.set(deps);
    remove.fixture.componentInstance.dependencies.set(['save']);
    other.fixture.componentInstance.dependencies.set(['save']);
    TestBed.tick();
    deps.push('export');
    const service = TestBed.inject(RequestLockService);
    service.start('export');
    TestBed.tick();
    expect(save.button.disabled).toBe(false);
    service.start('delete');
    TestBed.tick();
    expect(save.button.disabled).toBe(true);
    expect(other.button.disabled).toBe(false);
    save.fixture.componentInstance.dependencies.set(['export']);
    service.end('delete');
    TestBed.tick();
    expect(save.button.disabled).toBe(true);
    expect(remove.button.disabled).toBe(false);
    service.end('export');
    TestBed.tick();
    expect(save.button.disabled).toBe(false);
  });

  it('retains the local context on synthetic clicks and re-evaluates the own ID', () => {
    const { fixture, button } = mount();
    const host = fixture.componentInstance;
    host.dependencies.set(['delete', 'save']);
    const service = TestBed.inject(RequestLockService);
    service.start('delete');
    detect(fixture);
    const event: RequestLockMouseEvent = new MouseEvent('click');
    button.dispatchEvent(event);
    expect(event.context?.get(REQUEST_LOCK_ID)).toBe('save');
    service.end('delete');
    detect(fixture);
    expect(button.disabled).toBe(true);
    vi.advanceTimersByTime(500);
    detect(fixture);
    expect(button.disabled).toBe(false);
    button.click();
    service.start('save');
    service.start('delete');
    vi.advanceTimersByTime(10000);
    detect(fixture);
    expect(button.disabled).toBe(true);
    service.end('delete');
    detect(fixture);
    expect(button.disabled).toBe(false);
    host.idBinding = 'delete';
    host.invalid.set(true);
    detect(fixture);
    host.invalid.set(false);
    detect(fixture);
    expect(button.disabled).toBe(true);
    service.end('save');
    detect(fixture);
    expect(button.disabled).toBe(false);
  });
  it('resolves the nearest descendant button when the host is a wrapper', () => {
    const fixture = TestBed.createComponent(WrapperHostComponent);
    detect(fixture);

    const service = TestBed.inject(RequestLockService);
    const inner = fixture.nativeElement.querySelector(
      'button',
    ) as HTMLButtonElement;
    expect(inner.hasAttribute('disabled')).toBe(false);

    service.start('nested-flow');
    detect(fixture);
    expect(inner.hasAttribute('disabled')).toBe(true);

    service.end('nested-flow');
    detect(fixture);
    expect(inner.hasAttribute('disabled')).toBe(false);
  });

  it('does not throw when no button can be resolved on the host', () => {
    const fixture = TestBed.createComponent(NoButtonHostComponent);
    detect(fixture);

    const service = TestBed.inject(RequestLockService);
    expect(() => {
      service.start('no-button');
      detect(fixture);
      service.end('no-button');
      detect(fixture);
    }).not.toThrow();
  });

  it('generates a UUID when requestId is not bound in the template at all', () => {
    const fixture = TestBed.createComponent(UnboundHostComponent);
    detect(fixture);

    const id = fixture.componentInstance.lock().requestId();
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });
});

describe('RequestLockDirective $event', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([requestLockInterceptor])),
        provideHttpClientTesting(),
      ],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([60_000, null])(
    'clears the %s upload lock on cancellation before starting the next cycle',
    (maximum) => {
      const fixture = TestBed.createComponent(HostComponent);
      const host = fixture.componentInstance;
      host.idBinding = 'upload';
      host.maximum.set(maximum);
      detect(fixture);
      const button: HTMLButtonElement =
        fixture.nativeElement.querySelector('button');
      const http = TestBed.inject(HttpClient);
      const mock = TestBed.inject(HttpTestingController);
      button.click();
      const sub = http
        .post('/upload', {}, { context: host.lock().context() })
        .subscribe();
      const request = mock.expectOne('/upload');
      vi.advanceTimersByTime(10_001);
      detect(fixture);
      expect(button.disabled).toBe(true);
      sub.unsubscribe();
      detect(fixture);
      expect(request.cancelled).toBe(true);
      expect(host.lock().pendingCount()).toBe(0);
      expect(button.disabled).toBe(false);
      host.maximum.set(undefined);
      detect(fixture);
      button.click();
      http.post('/upload', {}, { context: host.lock().context() }).subscribe();
      vi.advanceTimersByTime(10_000);
      detect(fixture);
      expect(button.disabled).toBe(false);
      expect(host.lock().pendingCount()).toBe(1);
      mock.expectOne('/upload').flush({});
      mock.verify();
    },
  );

  it('falls back to the global pair without losing the click context', () => {
    const fixture = TestBed.createComponent(NativeEventHostComponent);
    fixture.componentInstance.maximum = 400;
    detect(fixture);
    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    button.click();
    const request = TestBed.inject(HttpTestingController).expectOne(
      '/api/ping',
    );
    expect(request.request.context.get(REQUEST_LOCK_ID)).toBe('event-flow');
    vi.advanceTimersByTime(9999);
    detect(fixture);
    expect(button.disabled).toBe(true);
    vi.advanceTimersByTime(1);
    detect(fixture);
    expect(button.disabled).toBe(false);
    request.flush({});
    TestBed.inject(HttpTestingController).verify();
  });

  it('carries a context that keeps the button disabled until the request settles', () => {
    const fixture = TestBed.createComponent(NativeEventHostComponent);
    detect(fixture);

    const httpMock = TestBed.inject(HttpTestingController);
    const button = fixture.nativeElement.querySelector(
      'button',
    ) as HTMLButtonElement;

    button.click();
    detect(fixture);
    expect(button.hasAttribute('disabled')).toBe(true);

    const req = httpMock.expectOne('/api/ping');
    expect(req.request.context.get(REQUEST_LOCK_ID)).toBe('event-flow');

    vi.advanceTimersByTime(500);
    detect(fixture);
    expect(button.hasAttribute('disabled')).toBe(true);

    req.flush({});
    detect(fixture);
    expect(button.hasAttribute('disabled')).toBe(false);

    httpMock.verify();
  });

  it('tags a click dispatched while locked, so the duplicate stays in the flow', () => {
    const fixture = TestBed.createComponent(NativeEventHostComponent);
    detect(fixture);

    const httpMock = TestBed.inject(HttpTestingController);
    const button = fixture.nativeElement.querySelector(
      'button',
    ) as HTMLButtonElement;

    button.click();
    button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    detect(fixture);

    const requests = httpMock.match('/api/ping');
    expect(requests.map((r) => r.request.context.get(REQUEST_LOCK_ID))).toEqual(
      ['event-flow', 'event-flow'],
    );

    const count = TestBed.inject(RequestLockService).pendingCount('event-flow');
    expect(count()).toBe(2);
    requests[1].flush({});
    detect(fixture);
    expect(count()).toBe(1);
    expect(button.hasAttribute('disabled')).toBe(true);

    requests[0].flush({});
    expect(count()).toBe(0);
    detect(fixture);
    expect(button.hasAttribute('disabled')).toBe(false);

    httpMock.verify();
  });
});
