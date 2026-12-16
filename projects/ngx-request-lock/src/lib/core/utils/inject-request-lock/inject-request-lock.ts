import { inject } from '@angular/core';
import { RequestLockService } from '../../services/request-lock-service/request-lock-service';
import { createRequestLockContext } from '../create-request-lock-context/create-request-lock-context';

/** Observe a fixed ID from an injection context, without adding a click listener. */
export function injectRequestLock(id: string) {
  const service = inject(RequestLockService);
  return {
    pending: service.isPending(id),
    pendingCount: service.pendingCount(id),
    context: () => createRequestLockContext(id),
  };
}
