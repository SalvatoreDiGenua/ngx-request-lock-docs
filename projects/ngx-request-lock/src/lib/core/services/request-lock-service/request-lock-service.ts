import { OnDestroy, Service, Signal, computed } from '@angular/core';
import { defer, finalize, MonoTypeOperatorFunction } from 'rxjs';
import {
  LOCK_STATE,
  RequestLockState,
} from '../request-lock-state/request-lock-state';

@Service()
export class RequestLockService implements OnDestroy {
  readonly [LOCK_STATE] = new RequestLockState();

  public pendingCount(id: string): Signal<number> {
    return computed(() => this[LOCK_STATE].count(id));
  }

  public isAnyPending(ids: readonly string[]): Signal<boolean> {
    const keys = [...new Set(ids.filter(Boolean))];
    return computed(() => keys.some((id) => this[LOCK_STATE].count(id) > 0));
  }

  public isPending(id: string): Signal<boolean> {
    return computed(() => this[LOCK_STATE].count(id) > 0);
  }

  /** Place after retry to hold the lock between attempts. */
  public track<T>(id: string): MonoTypeOperatorFunction<T> {
    return (source) =>
      id
        ? defer(() => {
            this.start(id);
            return source;
          }).pipe(finalize(() => this.end(id)))
        : source;
  }

  public start(id: string): void {
    this[LOCK_STATE].start(id);
  }

  public end(id: string): void {
    this[LOCK_STATE].end(id);
  }

  ngOnDestroy(): void {
    this[LOCK_STATE].destroy();
  }
}
