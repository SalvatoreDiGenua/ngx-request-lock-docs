# ngx-request-lock

Disable Angular buttons during HTTP requests and expose loading state through signals.

[![npm version](https://img.shields.io/npm/v/ngx-request-lock.svg)](https://www.npmjs.com/package/ngx-request-lock)
[![npm downloads](https://img.shields.io/npm/dm/ngx-request-lock.svg)](https://www.npmjs.com/package/ngx-request-lock)
[![bundle size](https://img.shields.io/bundlephobia/minzip/ngx-request-lock.svg?label=minzip)](https://bundlephobia.com/package/ngx-request-lock)
[![Angular](https://img.shields.io/badge/Angular-%5E22.0.0-dd0031.svg)](https://angular.dev)

[English documentation](https://ngx-request-lock-docs.netlify.app/) | [Documentazione in italiano](https://ngx-request-lock-docs.netlify.app/it/)

`ngx-request-lock` connects a button's disabled state to selected Angular `HttpClient` calls. Add `ngxRequestLock` to a button and pass the click event's `HttpContext` to the request. A shared `requestId` coordinates multiple buttons and concurrent or chained calls; a boolean signal exposes the pending state for loading labels and spinners.

By default, the directive releases the button after **10 seconds**, even when a request is still in progress. Use server-side idempotency for operations that must never run twice.

## Contents

- [Requirements and installation](#requirements-and-installation)
- [Compatibility](#compatibility)
- [Configure the HTTP interceptor](#configure-the-http-interceptor)
- [Disable a button during an HTTP request](#disable-a-button-during-an-http-request)
- [Use an explicit request ID](#use-an-explicit-request-id)
- [Coordinate buttons and chained requests](#coordinate-buttons-and-chained-requests)
- [Show loading state with a signal](#show-loading-state-with-a-signal)
- [Request lifecycle and safety timeouts](#request-lifecycle-and-safety-timeouts)
- [Controls and flows](#controls-and-flows)
- [Guida rapida in italiano](#guida-rapida-in-italiano)
- [Public API](#public-api)
- [Scope and limitations](#scope-and-limitations)
- [Documentation and support](#documentation-and-support)

## Requirements and installation

```bash
npm install ngx-request-lock
```

- The current package declares Angular peer dependencies `@angular/common ^22.0.0` and `@angular/core ^22.0.0`.
- Examples use standalone components, functional HTTP interceptors and signals.
- The default ID generator uses `crypto.randomUUID()`, which requires a secure browser context: HTTPS or `localhost`.

The library ships in Angular Package Format with `sideEffects: false` and supports tree-shaking. Its only declared runtime dependency is `tslib`, alongside the Angular peer dependencies.

## Compatibility

| `ngx-request-lock` | Angular   |
| ------------------ | --------- |
| `2.x`              | `^22.0.0` |
| `1.x`              | `^22.0.0` |

**Upgrading from 1.x.** You can keep `provideRequestLock()` and existing click handlers. Buttons with the same service and ID now share the activation window and deadline from the first click. Use separate IDs if the buttons need independent timers.

## Configure the HTTP interceptor

Register `provideRequestLock()` in the application config:

```ts
import { ApplicationConfig } from '@angular/core';
import { provideRequestLock } from 'ngx-request-lock';

export const appConfig: ApplicationConfig = {
  providers: [provideRequestLock()],
};
```

This provider registers `HttpClient` with `requestLockInterceptor`. If your app already configures `provideHttpClient`, add the interceptor to that configuration instead of calling `provideRequestLock()` alongside it:

```ts
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig } from '@angular/core';
import { requestLockInterceptor } from 'ngx-request-lock';

export const appConfig: ApplicationConfig = {
  providers: [provideHttpClient(withInterceptors([requestLockInterceptor]))],
};
```

Keep your existing HTTP features and interceptors in the same configuration.

## Disable a button during an HTTP request

The directive enriches the host's native click event with `requestId` and a ready `HttpContext`. Type the handler as `RequestLockMouseEvent` and pass `event.context` to `HttpClient`:

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { RequestLockDirective, RequestLockMouseEvent } from 'ngx-request-lock';

@Component({
  selector: 'app-save-button',
  imports: [RequestLockDirective],
  template: `
    <button type="button" ngxRequestLock (click)="save($event)">Save</button>
  `,
})
export class SaveButton {
  private readonly http = inject(HttpClient);

  protected save(event: RequestLockMouseEvent): void {
    this.http
      .post(
        '/api/items',
        { title: 'Hello' },
        {
          context: event.context,
        },
      )
      .subscribe();
  }
}
```

The `(click)` binding must be on the element carrying the directive. A handler on a descendant can run before the directive enriches the event; use an explicit ID for that pattern. The example subscribes to start the request; add error handling appropriate to your application.

## Use an explicit request ID

A template reference exposes the directive's `requestId()` signal. Build a request context from that ID when the handler does not use the enriched event:

```html
<button
  type="button"
  ngxRequestLock
  #lock="requestLock"
  (click)="ping(lock.requestId())"
>
  Ping
</button>
```

In the component, inject `HttpClient` and use the exported helper:

```ts
import { createRequestLockContext } from 'ngx-request-lock';

// Component method; `http` is an injected HttpClient.
protected ping(id: string): void {
  this.http.get('/api/ping', {
    context: createRequestLockContext(id),
  }).subscribe();
}
```

`HttpContext` holds client-side Angular metadata. The lock ID is not serialized into headers, the request body or query parameters, and is not sent to the server.

## Coordinate buttons and chained requests

Give related buttons the same ID and tag every participating request with it. In this example, Save sends a POST followed by a GET; Refresh joins the same flow:

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { switchMap } from 'rxjs';
import {
  RequestLockDirective,
  createRequestLockContext,
} from 'ngx-request-lock';

@Component({
  selector: 'app-item-editor',
  imports: [RequestLockDirective],
  template: `
    <button type="button" ngxRequestLock [requestId]="flowId" (click)="save()">
      Save
    </button>
    <button
      type="button"
      ngxRequestLock
      [requestId]="flowId"
      (click)="refresh()"
    >
      Refresh
    </button>
  `,
})
export class ItemEditor {
  private readonly http = inject(HttpClient);
  protected readonly flowId = crypto.randomUUID();

  protected save(): void {
    const context = createRequestLockContext(this.flowId);
    this.http
      .post('/api/items', { title: 'Hello' }, { context })
      .pipe(switchMap(() => this.http.get('/api/items', { context })))
      .subscribe();
  }

  protected refresh(): void {
    this.http
      .get('/api/items', {
        context: createRequestLockContext(this.flowId),
      })
      .subscribe();
  }
}
```

The interceptor reference-counts active requests per ID. The pending signal remains true while any tagged call is active. Linked buttons observe that state, subject to the directive's safety timeouts. A delayed follow-up request joins when it starts; the counter does not reserve a lock across gaps with no active requests.

## Show loading state with a signal

For a component that owns a stable ID, store the pending signal once and bind it in the template:

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import {
  RequestLockDirective,
  RequestLockService,
  createRequestLockContext,
} from 'ngx-request-lock';

@Component({
  selector: 'app-loading-button',
  imports: [RequestLockDirective],
  template: `
    <button
      type="button"
      ngxRequestLock
      [requestId]="requestId"
      [attr.aria-busy]="isPending()"
      (click)="save()"
    >
      {{ isPending() ? 'Saving…' : 'Save' }}
    </button>
  `,
})
export class LoadingButton {
  private readonly http = inject(HttpClient);
  protected readonly requestId = crypto.randomUUID();
  protected readonly isPending = inject(RequestLockService).isPending(
    this.requestId,
  );

  protected save(): void {
    this.http
      .post(
        '/api/items',
        { title: 'Hello' },
        {
          context: createRequestLockContext(this.requestId),
        },
      )
      .subscribe();
  }
}
```

`isPending(id)` returns a new computed signal on each call. Retain it when reading the same ID repeatedly. Use the signal for custom spinners, panel states or accessible loading labels. The directive updates the target button’s native `disabled` property.

## Request lifecycle and safety timeouts

1. A click locks the target button immediately. Other buttons using the same service and ID follow the shared lock, including buttons created while it is active.
2. Each subscribed HTTP request tagged with the ID increments the pending counter.
3. The interceptor uses `finalize` to decrement the counter on completion, error or unsubscription.
4. When the counter returns to zero, the pending signal becomes false and the lock clears.

By default the first click starts two timers for that ID. Further clicks during the lock do not extend the deadline.

- At **500 ms**, the lock clears if no request started in this click cycle. A previous request does not affect the next activation window.
- At **10 seconds** from the click, all linked buttons release the library lock even if HTTP is still pending. A new click starts a fresh deadline and keeps the existing count.

These timers never cancel HTTP calls or change the count. Requests started without a directive click, including calls that start after the activation window, lock linked buttons until the count returns to zero. Removing the initiating button cancels an empty wait. Once HTTP starts, the deadline survives removal.

### Combine the lock with form validation

```html
<button
  type="button"
  ngxRequestLock
  [disabled]="form.invalid"
  (click)="save($event)"
>
  Save
</button>
```

Apply both bindings to the **same native button**. The button stays disabled while either the application binding or the library lock is active. If validation changes during a save, the latest binding still applies after release. For a wrapper targeting a nested button, the directive can only restore the button's initial state. Put the directive directly on the button for dynamic validation.

## Controls and flows

The following APIs are available from version 2.0.0.

### Set the click deadline

Use `provideRequestLock({ activationTimeout: 800, maxLockDuration: 30_000 })` for application defaults. Manual interceptor registration retains the built-in defaults. Override either value on a button. An omitted or `undefined` input inherits the configured value.

```html
<button
  type="button"
  ngxRequestLock
  requestId="upload"
  [maxLockDuration]="null"
  #lock="requestLock"
  (click)="upload(lock.context())"
>
  Upload ({{ lock.pendingCount() }})
</button>
```

Pass the context to `HttpClient` and subscribe in the handler. With `null`, the activation window still applies, but a started upload holds the lock until the last subscription ends. Provide a way to cancel long operations. Use positive integer milliseconds up to 2,147,483,647. A numeric maximum must exceed the activation timeout. Invalid provider options throw a `RangeError`. An invalid combination on a button falls back to **both** configured defaults.

### Observe an operation

`lock.locked()` reflects the library's UI lock independently of the application's `disabled` binding. It can be true before HTTP starts and false while `lock.pending()` is still true. `lock.context()` creates a fresh context for the current ID. In a component initializer, `readonly save = injectRequestLock('save')` gives a custom control `save.pending()`, `save.pendingCount()` and `save.context()` for a fixed ID without starting any timers.

### Track a sequence and coordinate actions

```ts
// In a component with an injected HttpClient. Import retry from rxjs.
private readonly locks = inject(RequestLockService);
readonly busy = this.locks.isAnyPending(['save', 'delete']);

loadReport() {
  return this.http.get('/api/report').pipe(
    retry({ count: 2, delay: 1000 }),
    this.locks.track('report'),
  );
}
```

Subscribe to the result. Place `track` after `retry` on the outer stream to count one operation across pauses. Completion, error and unsubscription each release that subscription's count. Tagging an inner HTTP call as well counts it separately. The empty ID passes through unchanged.

Use `[lockWhenPending]="['delete']"` on Save and `[lockWhenPending]="['save']"` on Delete. Only active counts on other IDs matter. Dependencies do not propagate through other buttons. Replace the array to update the input. Call `isAnyPending` again to observe a different set of IDs.

### Lock a fieldset or guard submission

Import `RequestLockGroupDirective` and `RequestLockFormDirective` in the component. Use a single handler and subscribe to the request immediately.

```html
<form
  ngxRequestLockForm
  requestId="profile"
  #lock="requestLockForm"
  (lockedSubmit)="save(name.value, $event)"
>
  <fieldset ngxRequestLockGroup requestId="profile" manageAriaBusy>
    <legend>Profile</legend>
    <label>Name <input #name required /></label>
    <button type="submit" [disabled]="lock.pending()">Save</button>
  </fieldset>
</form>
```

```ts
save(name: string, context: HttpContext) {
  this.http.post('/api/profile', { name }, { context }).subscribe();
}
```

- A blank ID disables the fieldset and suppresses submission. A fieldset combines its own `disabled` binding with the shared lock. Native controls inside the first `legend` remain available. Individually disabled fields stay disabled. Optional `manageAriaBusy` owns `aria-busy` while enabled and restores the previous value on release of ownership.
- Enter, click and `requestSubmit()` use the same event. Native `form.submit()` bypasses it. The form prevents synchronous re-entry and checks the pending count without a click timeout. Other forms with the same ID see the operation once it is subscribed. Leave `ngxRequestLock` off the submit button.
- For Reactive Forms updated on change, use `[invalid]="form.invalid || form.pending"` and disable the button when either condition or `lock.pending()` holds. Recheck validity before sending. With deferred updates or async validators, guard `ngSubmit` instead. For `updateOn: 'submit'`, use `[disabled]="lockPending()"` where `lockPending = inject(RequestLockService).isPending('profile')`. Let the first submit synchronize edited values. Check `form.invalid || form.pending || lockPending()` in the handler. For Signal Forms use native `submit()` and `submitting()`. Use one submission path per form.

## Guida rapida in italiano

Dalla versione 2.0.0 i pulsanti con lo stesso servizio e lo stesso ID condividono i tempi di blocco fin dal primo clic. Usa ID diversi per gestire i tempi in modo indipendente. Dopo aver registrato `provideRequestLock()`, aggiungi `ngxRequestLock` al pulsante, passa `event.context` alla richiesta e sottoscrivila nel gestore del clic.

- **Tempi di blocco.** Per impostazione predefinita, il primo clic attende 500 ms e sblocca il gruppo dopo 10 secondi anche se la richiesta prosegue. Configura `activationTimeout` e `maxLockDuration` nel provider o sul pulsante. Usa millisecondi interi da 1 a 2.147.483.647. Il massimo deve superare l’attesa. Con `null` rimane solo l’attesa iniziale. Una configurazione globale non valida genera un `RangeError`, mentre sul pulsante ripristina entrambi i valori globali.
- **Stato e conteggio.** Con `#lock="requestLock"` leggi il blocco con `locked()` e le operazioni attive con `pending()` e `pendingCount()`. Per un controllo personalizzato usa `injectRequestLock(id)` e crea un nuovo contesto con `context()` per ogni richiesta.
- **Sequenze RxJS.** Applica `track(id)` dopo `retry` per mantenere il conteggio durante le pause. Se assegni lo stesso ID anche alla richiesta interna, il contatore registra entrambe le operazioni.
- **Azioni in conflitto.** Usa `[lockWhenPending]="['delete']"` su Salva. Con `isAnyPending(['save', 'delete'])` puoi aggiornare tutta la barra degli strumenti. Per cambiare gli ID, sostituisci l’array e ricrea il signal del servizio.
- **Gruppi di campi.** `ngxRequestLockGroup` disabilita un `fieldset` rispettando lo stato dei singoli controlli. I controlli nel primo `legend` restano disponibili. Con `manageAriaBusy` la direttiva aggiorna `aria-busy` in base al conteggio.
- **Invio del form.** Usa un ID non vuoto e un solo gestore `lockedSubmit` per clic, Invio e `requestSubmit()`. Passa `$event` come contesto HTTP e sottoscrivi subito la richiesta. Evita `ngxRequestLock` sul pulsante di invio. Il metodo nativo `form.submit()` salta l’evento. Con validatori asincroni o aggiornamenti differiti segui l’esempio con `ngSubmit` nella [guida ai flussi](https://ngx-request-lock-docs.netlify.app/it/flow-lock/). Con `updateOn: 'submit'` disabilita Salva solo durante la richiesta. Lascia disponibile il primo invio per aggiornare i valori e verifica nel gestore che il form sia valido, che la validazione sia terminata e che non ci siano richieste in corso.

## Public API

| Export                         | Kind                               | Purpose                                                                                                                                         |
| ------------------------------ | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `REQUEST_LOCK_ID`              | `HttpContextToken<string \| null>` | Request lock identifier; defaults to `null`.                                                                                                    |
| `createRequestLockContext(id)` | `(id: string) => HttpContext`      | Creates metadata for a tracked request.                                                                                                         |
| `requestLockInterceptor`       | `HttpInterceptorFn`                | Tracks requests carrying a lock ID.                                                                                                             |
| `RequestLockService`           | Root service                       | `start`, `end`, `isPending`, `pendingCount`, `isAnyPending`, `track`.                                                                           |
| `RequestLockDirective`         | Standalone directive               | `[ngxRequestLock]` exports `requestLock`. Inputs include `requestId`, `disabled`, `lockWhenPending`, `activationTimeout` and `maxLockDuration`. |
| `RequestLockMouseEvent`        | Interface extending `MouseEvent`   | Native click event enriched with `requestId` and `context`.                                                                                     |
| `provideRequestLock(options?)` | Provider factory                   | Configures `HttpClient`, the interceptor and the timers.                                                                                        |
| `RequestLockOptions`           | Interface                          | `activationTimeout?: number` and `maxLockDuration?: number \| null`.                                                                            |
| `injectRequestLock(id)`        | Injection helper                   | Pending state, count and a context factory for one ID.                                                                                          |
| `RequestLockGroupDirective`    | Standalone directive               | `fieldset[ngxRequestLockGroup]`, required `requestId`, optional `disabled` and `manageAriaBusy`.                                                |
| `RequestLockFormDirective`     | Standalone directive               | `form[ngxRequestLockForm]`, export `requestLockForm`, required `requestId`, optional `invalid` and output `lockedSubmit`.                       |

`RequestLockMouseEvent.requestId` and `.context` are optional in the TypeScript interface for compatibility with Angular's native event typing. The directive assigns them to the click event on its host.

## Scope and limitations

- Only requests tagged with a lock ID are tracked; untagged requests pass through unchanged.
- The directive targets the matching or nearest ancestor button, or the first descendant button. It does not disable every control in an arbitrary form or panel.
- It does not deduplicate requests already sent, cancel requests or debounce interactions.
- It does not replace server-side idempotency or concurrency controls.
- It ships no CSS, global spinner or toast system. Render custom loading UI from the pending signal.
- The default 10-second safety unlock means it is not a guarantee that buttons stay disabled for an entire long-running request.

## Documentation and support

| Guide         | English                                                                                 | Italiano                                                                                           |
| ------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Repeat clicks | [Prevent duplicate requests](https://ngx-request-lock-docs.netlify.app/problem/)        | [Evitare richieste duplicate](https://ngx-request-lock-docs.netlify.app/it/problem/)               |
| Architecture  | [HTTP interceptor and signals](https://ngx-request-lock-docs.netlify.app/architecture/) | [Interceptor HTTP e signal](https://ngx-request-lock-docs.netlify.app/it/architecture/)            |
| Setup         | [Installation](https://ngx-request-lock-docs.netlify.app/installation/)                 | [Installazione](https://ngx-request-lock-docs.netlify.app/it/installation/)                        |
| Examples      | [Button loading state](https://ngx-request-lock-docs.netlify.app/directive-usage/)      | [Stato di caricamento dei pulsanti](https://ngx-request-lock-docs.netlify.app/it/directive-usage/) |
| Shared flows  | [Coordinate HTTP requests](https://ngx-request-lock-docs.netlify.app/flow-lock/)        | [Coordinare le richieste HTTP](https://ngx-request-lock-docs.netlify.app/it/flow-lock/)            |

[Source code](https://github.com/SalvatoreDiGenua/ngx-request-lock-docs/tree/main/projects/ngx-request-lock) | [Issues](https://github.com/SalvatoreDiGenua/ngx-request-lock-docs/issues) | [Changelog](https://github.com/SalvatoreDiGenua/ngx-request-lock-docs/blob/main/CHANGELOG.md)

## License

[MIT](https://github.com/SalvatoreDiGenua/ngx-request-lock-docs/blob/main/LICENSE) © 2026.
