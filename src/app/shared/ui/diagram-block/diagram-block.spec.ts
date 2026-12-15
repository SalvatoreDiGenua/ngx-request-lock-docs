import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import en from '../../../../../public/i18n/en.json';
import italian from '../../../../../public/i18n/it.json';
import { DiagramBlockComponent } from './diagram-block';

describe('Request flow diagram', () => {
  for (const [lang, copy] of Object.entries({ en, it: italian })) {
    it(`shows when Save unlocks for single and chained requests in ${lang}`, async () => {
      await TestBed.configureTestingModule({
        imports: [
          DiagramBlockComponent,
          TranslocoTestingModule.forRoot({
            langs: { en, it: italian },
            translocoConfig: {
              defaultLang: lang,
              availableLangs: ['en', 'it'],
            },
            preloadLangs: true,
          }),
        ],
      }).compileComponents();

      const fixture = TestBed.createComponent(DiagramBlockComponent);
      await fixture.whenStable();
      const root: HTMLElement = fixture.nativeElement;
      const [single, chained] = root.querySelectorAll('input');
      const { enabled, disabled } = copy.architecture.dataFlow;
      const trace = () =>
        Array.from(root.querySelectorAll('li'), (row) => [
          row.querySelector('strong')?.textContent,
          row.querySelector('.state')?.lastChild?.textContent?.trim(),
        ]);

      expect(single.checked).toBe(true);
      expect(trace()).toEqual([
        ['0', disabled],
        ['1', disabled],
        ['0', enabled],
      ]);

      chained.click();
      await fixture.whenStable();
      expect(trace()).toEqual([
        ['0', disabled],
        ['1', disabled],
        ['2', disabled],
        ['1', disabled],
        ['0', enabled],
      ]);
      expect(root.querySelector('figcaption')?.textContent).toContain(
        copy.architecture.dataFlow.chainedSummary,
      );

      single.click();
      await fixture.whenStable();
      expect(trace()).toEqual([
        ['0', disabled],
        ['1', disabled],
        ['0', enabled],
      ]);
    });
  }
});
