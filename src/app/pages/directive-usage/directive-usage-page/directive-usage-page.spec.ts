import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import en from '../../../../../public/i18n/en.json';
import italian from '../../../../../public/i18n/it.json';
import { RequestLockService } from 'ngx-request-lock';
import { RequestLockGroupDemo } from './directive-usage-page';

describe('RequestLockGroupDemo', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        RequestLockGroupDemo,
        TranslocoTestingModule.forRoot({
          langs: { en, it: italian },
          translocoConfig: { defaultLang: 'en', availableLangs: ['en', 'it'] },
          preloadLangs: true,
        }),
      ],
    });
  });

  it('ignores a second start and balances only its own operation on navigation', async () => {
    const service = TestBed.inject(RequestLockService);
    const count = service.pendingCount('docs-group');
    for (const manual of [false, true]) {
      const fixture = TestBed.createComponent(RequestLockGroupDemo);
      fixture.detectChanges();
      await fixture.whenStable();
      const root: HTMLElement = fixture.nativeElement;
      const start = root.querySelector<HTMLButtonElement>('[data-start]')!;
      expect(count()).toBe(0);
      start.click();
      start.click();
      fixture.detectChanges();
      expect(count()).toBe(1);
      if (manual) {
        root.querySelector<HTMLButtonElement>('[data-end]')!.click();
        expect(count()).toBe(0);
        service.start('docs-group');
      }
      fixture.destroy();
      expect(count()).toBe(manual ? 1 : 0);
      if (manual) service.end('docs-group');
    }
  });
});
