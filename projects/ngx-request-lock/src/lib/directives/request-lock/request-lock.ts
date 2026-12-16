import {
  AfterViewInit,
  DestroyRef,
  Directive,
  ElementRef,
  Renderer2,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { HttpContext } from '@angular/common/http';
import {
  REQUEST_LOCK_OPTIONS,
  resolveOptions,
} from '../../core/tokens/request-lock-options/request-lock-options';
import { LOCK_STATE } from '../../core/services/request-lock-state/request-lock-state';
import { RequestLockService } from '../../core/services/request-lock-service/request-lock-service';
import { createRequestLockContext } from '../../core/utils/create-request-lock-context/create-request-lock-context';

/**
 * The `$event` of a `(click)` bound on the element that carries `ngxRequestLock`.
 *
 * ```html
 * <button ngxRequestLock (click)="save($event)">Save</button>
 * ```
 * ```ts
 * save(event: RequestLockMouseEvent) {
 *   this.http.post('/api/items', body, { context: event.context }).subscribe();
 * }
 * ```
 *
 * The properties are optional only because Angular types `$event` as
 * `PointerEvent`; the directive always sets them.
 */
export interface RequestLockMouseEvent extends MouseEvent {
  readonly requestId?: string;
  readonly context?: HttpContext;
}

@Directive({
  selector: '[ngxRequestLock]',
  exportAs: 'requestLock',
  host: {
    '(click)': 'onClick($event)',
  },
})
export class RequestLockDirective implements AfterViewInit {
  public readonly requestId = input<string, string | null>(
    crypto.randomUUID(),
    {
      transform: (value: string | null) => value || crypto.randomUUID(),
    },
  );

  readonly activationTimeout = input<number>();
  readonly maxLockDuration = input<number | null>();
  private readonly defaults = inject(REQUEST_LOCK_OPTIONS);
  readonly disabled = input<boolean | undefined, unknown>(undefined, {
    transform: booleanAttribute,
  });

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly renderer = inject(Renderer2);
  private readonly state = inject(RequestLockService)[LOCK_STATE];
  private readonly owner = Symbol();
  readonly pendingCount = computed(() => this.state.count(this.requestId()));
  readonly pending = computed(() => this.pendingCount() > 0);
  context(): HttpContext {
    return createRequestLockContext(this.requestId());
  }

  readonly lockWhenPending = input<readonly string[], readonly string[]>([], {
    transform: (ids) => [...ids],
  });
  readonly locked = computed(() => {
    const id = this.requestId();
    return (
      this.state.locked(id) ||
      this.lockWhenPending().some(
        (key) => key !== '' && key !== id && this.state.count(key) > 0,
      )
    );
  });
  private initiallyDisabled = false;

  protected isBlocked = false;
  protected isClicked = false;
  protected button: HTMLButtonElement | null = null;

  constructor() {
    effect(() => this.syncButton());
    effect((onCleanup) => {
      const id = this.requestId();
      onCleanup(() => this.state.cancelWait(id, this.owner));
    });
    inject(DestroyRef).onDestroy(() => {
      if (this.isBlocked) {
        this.isBlocked = false;
        this.setBlockStatus();
      }
    });
  }

  public ngAfterViewInit(): void {
    this.button =
      this.element.closest('button') ?? this.element.querySelector('button');
    this.initiallyDisabled = this.button?.disabled ?? false;
    this.syncButton();
  }

  public onClick(event?: MouseEvent): void {
    const id = this.requestId();
    if (!this.state.hasActiveClick(id)) {
      const options = resolveOptions(
        {
          activationTimeout: this.activationTimeout(),
          maxLockDuration: this.maxLockDuration(),
        },
        this.defaults,
      );
      this.state.click(id, this.owner, options ?? this.defaults);
    }
    this.isClicked = true;
    this.syncButton();

    if (event) {
      Object.assign(event, {
        requestId: id,
        context: this.context(),
      });
    }
  }

  private syncButton(): void {
    this.isBlocked = this.locked();
    if (!this.isBlocked) this.isClicked = false;
    this.setBlockStatus();
  }

  protected setBlockStatus(): void {
    const disabled = this.disabled() ?? this.initiallyDisabled;
    if (this.button) {
      this.renderer.setProperty(
        this.button,
        'disabled',
        this.isBlocked || disabled,
      );
    }
  }
}
