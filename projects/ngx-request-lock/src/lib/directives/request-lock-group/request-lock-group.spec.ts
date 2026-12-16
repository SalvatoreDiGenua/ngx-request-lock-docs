import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { retry, throwError } from 'rxjs';
import { RequestLockService } from '../../core/services/request-lock-service/request-lock-service';
import { RequestLockDirective } from '../request-lock/request-lock';
import { RequestLockGroupDirective } from './request-lock-group';

@Component({
  imports: [RequestLockGroupDirective, RequestLockDirective],
  template: ` <button ngxRequestLock requestId="a" [activationTimeout]="1200">
      Start
    </button>
    <fieldset
      ngxRequestLockGroup
      [requestId]="id()"
      [disabled]="invalid()"
      [manageAriaBusy]="manage()"
    >
      <legend>Details</legend>
      <input disabled /><input />
    </fieldset>`,
})
class Host {
  readonly id = signal('a');
  readonly invalid = signal(false);
  readonly manage = signal(true);
}
function setup(id = 'a') {
  const fixture = TestBed.createComponent(Host);
  const host = fixture.componentInstance;
  host.id.set(id);
  const root: HTMLElement = fixture.nativeElement;
  const group = root.querySelector('fieldset')!;
  const start = root.querySelector('button')!;
  const service = TestBed.inject(RequestLockService);
  const state = () => {
    fixture.detectChanges();
    return [group.disabled, group.getAttribute('aria-busy')];
  };
  return { fixture, host, group, start, service, state };
}

describe('RequestLockGroupDirective', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
  it('distinguishes activation, pending and expiry without rewriting descendants', () => {
    const { state, start, service, group, host } = setup();
    expect(state()).toEqual([false, 'false']);
    start.click();
    vi.advanceTimersByTime(1199);
    expect(state()).toEqual([true, 'false']);
    vi.advanceTimersByTime(1);
    expect(state()).toEqual([false, 'false']);
    start.click();
    service.start('a');
    expect(state()).toEqual([true, 'true']);
    vi.advanceTimersByTime(10000);
    expect(state()).toEqual([false, 'true']);
    start.click();
    expect(state()).toEqual([true, 'true']);
    host.invalid.set(true);
    service.end('a');
    expect(state()).toEqual([true, 'false']);
    host.invalid.set(false);
    expect(state()).toEqual([false, 'false']);
    expect(
      Array.from(group.querySelectorAll('input'), (i) => i.disabled),
    ).toEqual([true, false]);
  });
  it('ignores blank IDs and follows the current group during retry backoff', () => {
    const { state, host, service } = setup(' ');
    service.start('');
    expect(state()).toEqual([true, 'false']);
    const sub = throwError(() => Error())
      .pipe(retry({ count: 1, delay: 500 }), service.track('a'))
      .subscribe();
    host.id.set('a');
    expect(state()).toEqual([true, 'true']);
    host.id.set('  ');
    expect(state()).toEqual([true, 'false']);
    host.id.set('b');
    expect(state()).toEqual([false, 'false']);
    sub.unsubscribe();
    service.end('');
  });
  it('restores absent and pre-existing aria-busy independently on each activation', () => {
    const { state, group, host, fixture, service } = setup();
    host.manage.set(false);
    expect(state()).toEqual([false, null]);
    host.manage.set(true);
    expect(state()).toEqual([false, 'false']);
    host.manage.set(false);
    expect(state()).toEqual([false, null]);
    group.setAttribute('aria-busy', 'true');
    host.manage.set(true);
    expect(state()).toEqual([false, 'false']);
    service.start('a');
    expect(state()).toEqual([true, 'true']);
    service.end('a');
    expect(state()).toEqual([false, 'false']);
    fixture.destroy();
    expect(group.getAttribute('aria-busy')).toBe('true');
  });
});
