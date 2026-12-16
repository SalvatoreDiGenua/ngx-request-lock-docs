import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { requestLockInterceptor } from '../../core/interceptors/request-lock-interceptor/request-lock-interceptor';

import {
  REQUEST_LOCK_OPTIONS,
  RequestLockOptions,
  resolveOptions,
} from '../../core/tokens/request-lock-options/request-lock-options';
export type { RequestLockOptions } from '../../core/tokens/request-lock-options/request-lock-options';

/**
 * Registers `HttpClient` configured with the functional `requestLockInterceptor`.
 *
 * Add this to the `providers` array in your `ApplicationConfig`:
 * ```ts
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideRequestLock(),
 *     // Do not call provideHttpClient() separately
 *   ]
 * };
 * ```
 */
export function provideRequestLock(
  options: RequestLockOptions = {},
): EnvironmentProviders {
  const timers = resolveOptions(options);
  if (!timers)
    throw new RangeError(
      'Use positive integer delays up to 2147483647 ms. maxLockDuration must exceed activationTimeout or be null.',
    );
  return makeEnvironmentProviders([
    { provide: REQUEST_LOCK_OPTIONS, useValue: timers },
    provideHttpClient(withInterceptors([requestLockInterceptor])),
  ]);
}
