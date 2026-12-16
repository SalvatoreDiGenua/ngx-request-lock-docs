import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import en from '../../../../../public/i18n/en.json';
import italian from '../../../../../public/i18n/it.json';
import { preferences } from '../../preferences';
import { ThemeSwitchComponent } from './theme-switch';

describe('Documentation theme switch', () => {
  const key = 'ngx-request-lock-docs.theme';
  const setItem = vi.fn();
  beforeEach(() => {
    vi.stubGlobal('localStorage', { setItem });
    TestBed.configureTestingModule({
      imports: [
        ThemeSwitchComponent,
        TranslocoTestingModule.forRoot({
          langs: { en, it: italian },
          translocoConfig: { defaultLang: 'it', availableLangs: ['it', 'en'] },
          preloadLangs: true,
        }),
      ],
    });
  });
  afterEach(() => {
    document.documentElement.classList.remove('dark');
    vi.unstubAllGlobals();
    setItem.mockReset();
  });
  it('reflects the preloaded theme, updates the pressed state and persists the selection', async () => {
    document.documentElement.classList.add('dark');
    const fixture = TestBed.createComponent(ThemeSwitchComponent);
    await fixture.whenStable();
    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    expect(button.getAttribute('aria-label')).toBe(italian.header.darkMode);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    button.click();
    fixture.detectChanges();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(setItem).toHaveBeenLastCalledWith(key, 'light');
    expect(button.getAttribute('aria-pressed')).toBe('false');
    button.click();
    fixture.detectChanges();
    expect(setItem).toHaveBeenLastCalledWith(key, 'dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
  it('keeps language persistence from blocking the theme switch when storage access fails', () => {
    const denied = () => {
      throw new DOMException('Denied', 'SecurityError');
    };
    vi.stubGlobal('localStorage', {
      getItem: denied,
      setItem: denied,
      removeItem: denied,
    });
    expect(preferences.getItem('language')).toBeNull();
    expect(() => preferences.setItem('language', 'it')).not.toThrow();
    expect(() => preferences.removeItem('language')).not.toThrow();
  });

  it('still switches when storage is blocked', async () => {
    setItem.mockImplementation(() => {
      throw new Error('denied');
    });
    const fixture = TestBed.createComponent(ThemeSwitchComponent);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('button').click();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
