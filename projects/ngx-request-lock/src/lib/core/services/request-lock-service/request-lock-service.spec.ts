import { Component, inject } from '@angular/core';
import { defer, of, Subject, throwError, retry, timer, take } from 'rxjs';
import { RequestLockDirective } from '../../../directives/request-lock/request-lock';
import { TestBed } from '@angular/core/testing';
import { RequestLockService } from './request-lock-service';

@Component({
  imports: [RequestLockDirective],
  template:
    '<button ngxRequestLock requestId="report" [maxLockDuration]="null" (click)="poll()">Report</button>',
})
class PollingButton {
  private readonly service = inject(RequestLockService);
  poll() {
    timer(0, 12000).pipe(take(2), this.service.track('report')).subscribe();
  }
}
describe('RequestLockService', () => {
  let service: RequestLockService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RequestLockService);
  });

  it('returns false for an unknown id', () => {
    expect(service.isPending('unknown')()).toBe(false);
  });

  it('flips isPending to true on start and back to false on end', () => {
    const pending = service.isPending('a');
    expect(pending()).toBe(false);

    service.start('a');
    expect(pending()).toBe(true);

    service.end('a');
    expect(pending()).toBe(false);
  });

  it('reference-counts multiple starts per id', () => {
    const pending = service.isPending('flow');

    service.start('flow');
    service.start('flow');
    service.start('flow');
    expect(pending()).toBe(true);

    service.end('flow');
    expect(pending()).toBe(true);

    service.end('flow');
    expect(pending()).toBe(true);

    service.end('flow');
    expect(pending()).toBe(false);
  });

  it('reports the live count and pending state together', () => {
    const count = service.pendingCount('flow'),
      pending = service.isPending('flow');
    const sample = () => [count(), pending()];
    const values = [sample()];
    for (const operation of ['start', 'start', 'end', 'end'] as const) {
      service[operation]('flow');
      values.push(sample());
    }
    expect(values).toEqual([
      [0, false],
      [1, true],
      [2, true],
      [1, true],
      [0, false],
    ]);
  });
  it('tracks each subscription and ignores empty IDs', () => {
    const source = new Subject<number>();
    const count = service.pendingCount('flow');
    const result = source.pipe(service.track('flow'));
    expect(count()).toBe(0);
    const a = result.subscribe(),
      b = result.subscribe();
    expect(count()).toBe(2);
    a.unsubscribe();
    expect(count()).toBe(1);
    source.complete();
    expect(count()).toBe(0);
    expect(b.closed).toBe(true);
    expect(source.pipe(service.track(''))).toBe(source);
    const observer = vi.fn();
    of(42).pipe(service.track('flow')).subscribe(observer);
    expect(observer).toHaveBeenCalledWith(42);
    expect(count()).toBe(0);
  });
  it('keeps the lock between polls even beyond the default ceiling', () => {
    vi.useFakeTimers();
    try {
      const fixture = TestBed.createComponent(PollingButton);
      fixture.detectChanges();
      const button: HTMLButtonElement =
        fixture.nativeElement.querySelector('button');
      button.click();
      vi.advanceTimersByTime(11000);
      fixture.detectChanges();
      expect(button.disabled).toBe(true);
      vi.advanceTimersByTime(1000);
      fixture.detectChanges();
      expect(button.disabled).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
  it('releases after synchronous failures, retry exhaustion or cancellation in backoff', () => {
    vi.useFakeTimers();
    try {
      const count = service.pendingCount('flow');
      const error = vi.fn();
      const broken = defer(() => {
        throw Error('sync');
      });
      broken.pipe(service.track('flow')).subscribe({ error });
      expect(error).toHaveBeenCalledOnce();
      expect(count()).toBe(0);
      const retrying = throwError(() => Error('failed')).pipe(
        retry({ count: 1, delay: 200 }),
        service.track('flow'),
      );
      const sub = retrying.subscribe({ error });
      expect(count()).toBe(1);
      sub.unsubscribe();
      expect(count()).toBe(0);
      retrying.subscribe({ error });
      vi.advanceTimersByTime(200);
      expect(error).toHaveBeenCalledTimes(2);
      expect(count()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });
  it('snapshots dependencies, ignoring duplicates and empty IDs', () => {
    const ids = ['a', 'a', '', 'b'];
    const any = service.isAnyPending(ids);
    ids.push('c');
    service.start('');
    service.start('c');
    expect(any()).toBe(false);
    expect(service.isAnyPending([])()).toBe(false);
    expect(service.isAnyPending(ids)()).toBe(true);
    service.start('a');
    service.start('b');
    service.end('b');
    expect(any()).toBe(true);
    service.end('a');
    expect(any()).toBe(false);
  });
  it('keeps ids independent from each other', () => {
    const a = service.isPending('a');
    const b = service.isPending('b');

    service.start('a');
    expect(a()).toBe(true);
    expect(b()).toBe(false);

    service.start('b');
    expect(a()).toBe(true);
    expect(b()).toBe(true);

    service.end('a');
    expect(a()).toBe(false);
    expect(b()).toBe(true);

    service.end('b');
    expect(a()).toBe(false);
    expect(b()).toBe(false);
  });

  it('is safe to end an id that was never started', () => {
    expect(() => service.end('never-started')).not.toThrow();
    expect(service.isPending('never-started')()).toBe(false);
  });

  it('returns a live signal that reflects future state changes', () => {
    const pending = service.isPending('live');
    expect(pending()).toBe(false);

    service.start('live');
    expect(pending()).toBe(true);

    service.end('live');
    expect(pending()).toBe(false);
  });
});
