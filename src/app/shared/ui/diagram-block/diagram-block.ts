import { Component, computed, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

const click = { event: 'click', count: 0 };
const post = { event: 'post', count: 1 };
const release = { event: 'release', count: 0 };

const singleRequest = [click, post, release];
const chainedRequests = [
  click,
  post,
  { event: 'get', count: 2 },
  { event: 'postEnd', count: 1 },
  release,
];

@Component({
  selector: 'ngx-diagram-block',
  imports: [TranslocoDirective],
  styleUrl: './diagram-block.css',
  template: `
    <figure *transloco="let t; prefix: 'architecture.dataFlow'">
      <div class="controls">
        <fieldset>
          <legend class="sr-only">{{ t('scenario') }}</legend>
          @for (option of [false, true]; track option) {
            <label>
              <input
                type="radio"
                class="sr-only"
                name="request-sequence"
                [checked]="chained() === option"
                (change)="chained.set(option)"
              />
              <span>{{ option ? 'POST + GET' : t('single') }}</span>
            </label>
          }
        </fieldset>
        <code>requestId = 'save'</code>
      </div>

      <div class="columns" aria-hidden="true">
        <span>{{ t('event') }}</span>
        <span>{{ t('active') }}</span>
        <span>{{ t('button') }}</span>
      </div>

      <ol>
        @for (stage of stages(); track stage.event; let last = $last) {
          <li [class.released]="last">
            <div class="event">
              <span class="node" aria-hidden="true">{{ $index + 1 }}</span>
              <h3>{{ t(stage.event + '.title') }}</h3>
              <p [innerHTML]="t(stage.event + '.text')"></p>
            </div>
            <span class="count">
              <span class="detail">{{ t('active') }}</span>
              <strong>{{ stage.count }}</strong>
            </span>
            <span class="state">
              <span class="sr-only">{{ t('button') }}</span>
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.75"
                stroke-linecap="round"
              >
                <rect x="4" y="10" width="16" height="12" rx="3" />
                <path
                  [attr.d]="
                    last ? 'M8 10V6a4 4 0 0 1 8 0' : 'M8 10V6a4 4 0 0 1 8 0v4'
                  "
                />
                <path d="M12 15v2" />
              </svg>
              {{ t(last ? 'enabled' : 'disabled') }}
            </span>
          </li>
        }
      </ol>
      <figcaption aria-live="polite" aria-atomic="true">
        <code>isPending('save')</code>
        {{ t(chained() ? 'chainedSummary' : 'singleSummary') }}
      </figcaption>
    </figure>
  `,
})
export class DiagramBlockComponent {
  protected readonly chained = signal(false);
  protected readonly stages = computed(() =>
    this.chained() ? chainedRequests : singleRequest,
  );
}
