import { DestroyRef, inject, signal } from '@angular/core';
import { RequestLockService } from 'ngx-request-lock';

/** The visitor controls completion instead of waiting for a network response. */
export function demoOperation(id: string) {
  const locks = inject(RequestLockService);
  const active = signal(false);
  function start() {
    if (active()) return;
    active.set(true);
    locks.start(id);
  }
  function end() {
    if (!active()) return;
    active.set(false);
    locks.end(id);
  }
  inject(DestroyRef).onDestroy(end);
  return { active: active.asReadonly(), start, end };
}
