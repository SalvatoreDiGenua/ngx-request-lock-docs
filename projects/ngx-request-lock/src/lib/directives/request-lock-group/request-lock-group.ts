import {
  Directive,
  ElementRef,
  Renderer2,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { RequestLockService } from '../../core/services/request-lock-service/request-lock-service';
import { LOCK_STATE } from '../../core/services/request-lock-state/request-lock-state';

@Directive({
  selector: 'fieldset[ngxRequestLockGroup]',
  host: { '[disabled]': 'disabled() || locked()' },
})
export class RequestLockGroupDirective {
  readonly requestId = input.required<string, string>({
    transform: (id) => (id.trim() ? id : ''),
  });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly manageAriaBusy = input(false, { transform: booleanAttribute });
  private readonly state = inject(RequestLockService)[LOCK_STATE];
  protected readonly locked = computed(
    () => !this.requestId() || this.state.locked(this.requestId()),
  );

  constructor() {
    const field =
      inject<ElementRef<HTMLFieldSetElement>>(ElementRef).nativeElement;
    const renderer = inject(Renderer2);
    effect((onCleanup) => {
      if (!this.manageAriaBusy()) return;
      const initial = field.getAttribute('aria-busy');
      const id = this.requestId();
      renderer.setAttribute(
        field,
        'aria-busy',
        String(!!id && this.state.count(id) > 0),
      );
      onCleanup(() => {
        if (initial === null) renderer.removeAttribute(field, 'aria-busy');
        else renderer.setAttribute(field, 'aria-busy', initial);
      });
    });
  }
}
