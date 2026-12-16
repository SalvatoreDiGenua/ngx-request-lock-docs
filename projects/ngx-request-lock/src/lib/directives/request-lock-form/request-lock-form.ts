import { HttpContext } from '@angular/common/http';
import {
  Directive,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { RequestLockService } from '../../core/services/request-lock-service/request-lock-service';
import { LOCK_STATE } from '../../core/services/request-lock-state/request-lock-state';
import { createRequestLockContext } from '../../core/utils/create-request-lock-context/create-request-lock-context';

@Directive({
  selector: 'form[ngxRequestLockForm]',
  exportAs: 'requestLockForm',
  host: { '(submit)': 'onSubmit($event)' },
})
export class RequestLockFormDirective {
  readonly requestId = input.required<string, string>({
    transform: (id) => (id.trim() ? id : ''),
  });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly lockedSubmit = output<HttpContext>();
  private readonly state = inject(RequestLockService)[LOCK_STATE];
  readonly pending = computed(
    () => !!this.requestId() && this.state.count(this.requestId()) > 0,
  );
  private submitting = false;

  context(): HttpContext {
    return createRequestLockContext(this.requestId());
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (
      this.submitting ||
      !this.requestId() ||
      this.invalid() ||
      this.pending()
    )
      return;
    // Also guard synchronous re-entry before the handler subscribes to HTTP.
    this.submitting = true;
    queueMicrotask(() => (this.submitting = false));
    this.lockedSubmit.emit(this.context());
  }
}
