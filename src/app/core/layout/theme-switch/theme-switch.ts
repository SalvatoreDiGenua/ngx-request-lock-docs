import { Component, DOCUMENT, inject, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { preferences } from '../../preferences';

@Component({
  selector: 'ngx-theme-switch',
  imports: [TranslocoPipe],
  template: ` <button
    type="button"
    class="grid size-10 cursor-pointer place-items-center rounded-lg text-slate-700 hover:bg-sky-50 hover:text-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:text-sky-200 dark:hover:bg-slate-800 dark:focus-visible:outline-sky-300"
    [attr.aria-label]="'header.darkMode' | transloco"
    [attr.aria-pressed]="dark()"
    [title]="(dark() ? 'header.toLight' : 'header.toDark') | transloco"
    (click)="toggle()"
  >
    <svg
      class="size-5 dark:hidden"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linejoin="round"
    >
      <path d="M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z" />
    </svg>
    <svg
      class="hidden size-5 dark:block"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
    >
      <circle cx="12" cy="12" r="4" />
      <path
        d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"
      />
    </svg>
  </button>`,
})
export class ThemeSwitchComponent {
  private readonly root = inject(DOCUMENT).documentElement;
  protected readonly dark = signal(this.root.classList.contains('dark'));
  protected toggle(): void {
    const dark = this.root.classList.toggle('dark');
    this.dark.set(dark);
    preferences.setItem('ngx-request-lock-docs.theme', dark ? 'dark' : 'light');
  }
}
