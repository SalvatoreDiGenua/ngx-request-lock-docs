# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The bilingual documentation serves two groups with equal priority.

- Angular developers evaluating `ngx-request-lock` need to reproduce a repeated click, understand the behavior and integrate their first request.
- Developers already using the library need to look up an API, trace a shared operation and check what happens when requests overlap, fail or outlast a lock.

## Product Purpose

Help developers decide when to lock a control, implement that behavior and verify when the control becomes available again. A reader should be able to move from a working example to the relevant API and explain its limits.

## Positioning

`ngx-request-lock` connects a button to selected Angular `HttpClient` calls through the click event’s `HttpContext` and an interceptor. Buttons sharing a `requestId` lock together from the first click, including buttons mounted later. Signals expose pending state for custom controls.

## Operating Context

Readers can install the library, configure the interceptor, copy code and try examples in the browser. The form and fieldset demos let them start a save, attempt a second action and finish the save manually. Demo data stays on the page.

## Capabilities and Constraints

- Document the default 500 ms activation window and 10 second release deadline. A lock can expire while HTTP is still pending. Operations that must never run twice require server-side idempotency.
- Cover custom controls with `injectRequestLock`, retries and polling with `track`, conflicting actions with `lockWhenPending` and groups and forms with `ngxRequestLockGroup` and `ngxRequestLockForm`.
- Preserve prerendered English routes at the root and Italian equivalents under `/it/`. Switching languages keeps the current topic. Maintain localized metadata, canonical URLs and language alternates.
- Support system theme preferences and remember an explicit choice when storage is available.

## Evidence on Hand

- [Library README](projects/ngx-request-lock/README.md) and [changelog](CHANGELOG.md) for API usage, compatibility and version changes.
- [Documentation routes](src/app/app.routes.ts), [English copy](public/i18n/en.json) and [Italian copy](public/i18n/it.json) for topic and language coverage.
- [Interactive examples](src/app/pages/examples/) for observable behavior.

## Product Principles

1. Make first integration and direct API lookup equally accessible.
2. Pair examples with observable outcomes, including the conditions that release a lock.
3. Distinguish client-side click prevention from server-side guarantees.
4. Keep both languages aligned and preserve exact API identifiers in translations.

## Accessibility & Inclusion

Meet WCAG AA and pass axe checks. Ensure keyboard users can operate the demos, follow focus and perceive pending and completed states. Maintain readable contrast in both themes and keep examples usable on narrow screens.
