# Changelog

All notable changes to `ngx-request-lock` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-12-16

### Changed

- Buttons sharing a service and a `requestId` now lock together from the first click. They share the activation window and the deadline. Assign different IDs to controls that need independent timers. Existing `provideRequestLock()` calls keep the 500 ms activation window and 10-second deadline.

### Added

- Configure `activationTimeout` and `maxLockDuration` globally or on a button. Set the maximum to `null` for long uploads.
- Read `locked()`, `pending()`, `pendingCount()` and `context()` from the button directive. Use `injectRequestLock(id)` for custom controls.
- Track an entire RxJS subscription with `RequestLockService.track(id)`, including waits between retries or polls.
- Coordinate separate actions with `lockWhenPending` and `isAnyPending(ids)`.
- Lock a native fieldset with `ngxRequestLockGroup` and optionally manage `aria-busy`.
- Guard native form submission with `ngxRequestLockForm` and `lockedSubmit`, including Enter and `requestSubmit()`.
- Added bilingual examples and interactive demos for fieldsets and forms. The documentation site remembers the selected light or dark theme when browser storage is available.

### Fixed

- A synchronous error from a downstream interceptor now releases exactly one count before propagating.
- Each new click cycle gets its own activation window (500 ms by default), even after a successful request.
- Native buttons with `ngxRequestLock` and `[disabled]` now respect the latest application binding throughout the lock and on release.
- Newly mounted buttons immediately reflect an existing lock for their ID.
- Releasing the UI leaves the HTTP counter intact. Destroying the initiating control cancels an unclaimed wait and preserves an active request's deadline.

### In italiano

- Puoi impostare i tempi di blocco per tutta l’app o per un pulsante, leggere lo stato e il conteggio dai signal e usare `injectRequestLock` nei controlli personalizzati.
- Con `track` puoi seguire una sequenza RxJS anche tra un tentativo e il successivo. Con `lockWhenPending` e `isAnyPending` puoi coordinare azioni con ID diversi.
- `ngxRequestLockGroup` blocca un gruppo di campi. `ngxRequestLockForm` gestisce gli invii da tastiera, da pulsante e da `requestSubmit()`. Il sito include due demo e un selettore del tema chiaro o scuro.
- I pulsanti con lo stesso ID condividono attesa e scadenza anche se compaiono a operazione avviata. Usa ID diversi per i pulsanti che richiedono tempi indipendenti. Ogni nuovo ciclo riparte con i propri tempi e rispetta il valore corrente di `disabled`. Un errore sincrono nell’interceptor successivo non lascia più richieste nel conteggio.

## [1.2.0] - 2026-09-23

### Added

- `RequestLockDirective` attaches `requestId` and a ready `HttpContext` to the
  native click event, typed as `RequestLockMouseEvent`, so
  `(click)="save($event)"` needs no template reference.
- Documentation examples in the Installation and Architecture pages now show
  the native click event flow, while retaining `createRequestLockContext(id)`
  for manual request context creation.

## [1.0.0] - 2026-07-27

Initial public release.

### Added

- `REQUEST_LOCK_ID`: `HttpContextToken<string | null>` that tags a request
  with a lock identifier.
- `createRequestLockContext(id)`: helper that builds the `HttpContext` to
  attach to a tracked request.
- `requestLockInterceptor`: functional `HttpInterceptorFn` that drives the
  service based on the request context.
- `RequestLockService`: root-provided, signal-backed service holding a
  reference-counted map of pending requests. Exposes `isPending(id)` as
  `Signal<boolean>`.
- `RequestLockDirective` (selector `[ngxRequestLock]`, `exportAs: 'requestLock'`):
  standalone directive that toggles the nearest button's `disabled`
  attribute based on the shared signal. Supports whole-flow locks via a
  shared `requestId`.
- `provideRequestLock()`: environment provider that registers
  `provideHttpClient(withInterceptors([requestLockInterceptor]))` in one call.
- Two safety timeouts on the directive: 500 ms if no pending state has
  been observed, and 10 s unconditional ceiling.
- Unit test suite covering the service, interceptor, context helper, and
  directive (22 tests, Vitest).

### Notes

- Requires Angular v22 or newer.
- Distributed as Angular Package Format, tree-shakable, `sideEffects: false`.
- Zero CSS shipped: the library stays styling-agnostic.

[1.2.0]: https://github.com/SalvatoreDiGenua/ngx-request-lock-docs/releases/tag/v1.2.0
[1.0.0]: https://github.com/SalvatoreDiGenua/ngx-request-lock-docs/releases/tag/v1.0.0
