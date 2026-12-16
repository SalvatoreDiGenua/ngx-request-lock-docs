import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RequestLockService } from '../../services/request-lock-service/request-lock-service';
import { REQUEST_LOCK_ID } from '../../tokens/request-lock-token';
import { injectRequestLock } from './inject-request-lock';

@Component({
  template:
    '<button [disabled]="invalid || save.pending()" [attr.aria-busy]="save.pending()">Save</button>',
})
class CustomControl {
  readonly save = injectRequestLock('save');
  readonly invalid = false;
}

it('observes work started without a click with no activation or expiry timer', () => {
  const service = TestBed.inject(RequestLockService);
  vi.useFakeTimers();
  try {
    const lock = TestBed.runInInjectionContext(() => injectRequestLock('save'));
    service.start('save');
    expect(lock.pending()).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
    service.end('save');
    expect(lock.pendingCount()).toBe(0);
  } finally {
    vi.useRealTimers();
  }
});

it('creates independent contexts and updates disabled and aria-busy', () => {
  const service = TestBed.inject(RequestLockService);
  const lock = TestBed.runInInjectionContext(() => injectRequestLock('save'));
  expect(lock.context()).not.toBe(lock.context());
  expect(lock.context().get(REQUEST_LOCK_ID)).toBe('save');
  const fixture = TestBed.createComponent(CustomControl);
  const button: HTMLButtonElement =
    fixture.nativeElement.querySelector('button');
  service.start('save');
  fixture.detectChanges();
  expect(lock.pendingCount()).toBe(1);
  expect(button.getAttribute('aria-busy')).toBe('true');
  expect(button.disabled).toBe(true);
  service.end('save');
  fixture.detectChanges();
  expect(button.disabled).toBe(false);
  expect(lock.pending()).toBe(false);
});
