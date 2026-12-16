import { signal, untracked } from '@angular/core';

import type { RequestLockOptions } from '../../tokens/request-lock-options/request-lock-options';

// Keep the UI coordination API out of the public package exports.
export const LOCK_STATE = Symbol('RequestLockState');

interface Cycle {
  count: number;
  waitingFor?: symbol;
  clickActive?: boolean;
  expired?: boolean;
  activation?: ReturnType<typeof setTimeout>;
  deadline?: ReturnType<typeof setTimeout>;
}

/** Internal state shared by the HTTP counter and the buttons observing it. */
export class RequestLockState {
  private readonly cycles = signal(new Map<string, Cycle>());

  destroy(): void {
    for (const cycle of untracked(this.cycles).values())
      this.clearTimers(cycle);
  }

  count(id: string): number {
    return this.cycles().get(id)?.count ?? 0;
  }

  locked(id: string): boolean {
    const cycle = this.cycles().get(id);
    return !!cycle && !cycle.expired;
  }

  hasActiveClick(id: string): boolean {
    return untracked(this.cycles).get(id)?.clickActive === true;
  }

  click(
    id: string,
    owner: symbol,
    { activationTimeout, maxLockDuration }: Required<RequestLockOptions>,
  ): void {
    const current = untracked(this.cycles).get(id);
    if (current?.clickActive) return;
    const count = current?.count ?? 0;
    this.set(id, {
      count,
      clickActive: true,
      waitingFor: count ? undefined : owner,
      activation: count
        ? undefined
        : setTimeout(() => this.set(id), activationTimeout),
      deadline:
        maxLockDuration === null
          ? undefined
          : setTimeout(
              () => this.set(id, { count: this.count(id), expired: true }),
              maxLockDuration,
            ),
    });
  }

  cancelWait(id: string, owner: symbol): void {
    if (untracked(this.cycles).get(id)?.waitingFor === owner) this.set(id);
  }

  start(id: string): void {
    const current = untracked(this.cycles).get(id);
    clearTimeout(current?.activation);
    this.set(id, {
      count: (current?.count ?? 0) + 1,
      clickActive: current?.clickActive,
      deadline: current?.deadline,
      expired: current?.expired,
    });
  }

  end(id: string): void {
    const current = untracked(this.cycles).get(id);
    if (!current?.count) return;
    this.set(
      id,
      current.count === 1
        ? undefined
        : { ...current, count: current.count - 1 },
    );
  }

  private set(id: string, cycle?: Cycle): void {
    const next = new Map(untracked(this.cycles));
    if (cycle) {
      next.set(id, cycle);
    } else {
      const current = next.get(id);
      if (current) this.clearTimers(current);
      next.delete(id);
    }
    this.cycles.set(next);
  }

  private clearTimers(cycle: Cycle): void {
    clearTimeout(cycle.activation);
    clearTimeout(cycle.deadline);
  }
}
