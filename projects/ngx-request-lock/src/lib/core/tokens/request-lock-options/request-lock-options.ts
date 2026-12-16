import { InjectionToken } from '@angular/core';

export interface RequestLockOptions {
  /** Milliseconds to wait for a request after clicking. Defaults to 500. */
  activationTimeout?: number;
  /** Milliseconds from click to UI release. Use null to wait for completion. */
  maxLockDuration?: number | null;
}

const defaults: Required<RequestLockOptions> = {
  activationTimeout: 500,
  maxLockDuration: 10_000,
};

export const REQUEST_LOCK_OPTIONS = new InjectionToken<
  Required<RequestLockOptions>
>('Request lock timers', { factory: () => defaults });

function validDelay(ms: number): boolean {
  return Number.isInteger(ms) && ms > 0 && ms <= 2_147_483_647;
}

export function resolveOptions(
  options: RequestLockOptions,
  base = defaults,
): Required<RequestLockOptions> | null {
  const {
    activationTimeout = base.activationTimeout,
    maxLockDuration = base.maxLockDuration,
  } = options;
  if (!validDelay(activationTimeout)) return null;
  if (
    maxLockDuration !== null &&
    (!validDelay(maxLockDuration) || maxLockDuration <= activationTimeout)
  )
    return null;
  return { activationTimeout, maxLockDuration };
}
