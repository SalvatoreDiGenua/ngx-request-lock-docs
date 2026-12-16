import { TestBed } from '@angular/core/testing';
import { provideRequestLock } from './provide-request-lock';
import { REQUEST_LOCK_OPTIONS } from '../../core/tokens/request-lock-options/request-lock-options';
describe('provideRequestLock', () => {
  it.each([0, -1, NaN, 0.5, 2147483648, Infinity])(
    'rejects invalid timer %s',
    (value) => {
      expect(() => provideRequestLock({ activationTimeout: value })).toThrow(
        RangeError,
      );
      expect(() => provideRequestLock({ maxLockDuration: value })).toThrow(
        RangeError,
      );
    },
  );
  it('supplies the standard deadlines without a provider', () => {
    expect(TestBed.inject(REQUEST_LOCK_OPTIONS)).toEqual({
      activationTimeout: 500,
      maxLockDuration: 10000,
    });
  });
  it('preserves strict mode and overrides the activation timeout', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRequestLock({ activationTimeout: 25, maxLockDuration: null }),
      ],
    });
    expect(TestBed.inject(REQUEST_LOCK_OPTIONS)).toEqual({
      activationTimeout: 25,
      maxLockDuration: null,
    });
  });
});
