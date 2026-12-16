import { resolveOptions } from './request-lock-options';

describe('Timeout options', () => {
  it('inherits undefined, supports null and validates the merged pair', () => {
    expect(resolveOptions({})).toEqual({
      activationTimeout: 500,
      maxLockDuration: 10000,
    });
    const base = { activationTimeout: 50, maxLockDuration: 100 };
    expect(
      resolveOptions(
        { activationTimeout: undefined, maxLockDuration: null },
        base,
      ),
    ).toEqual({ ...base, maxLockDuration: null });
    expect(resolveOptions({ activationTimeout: 100 }, base)).toBeNull();
    expect(
      resolveOptions({ activationTimeout: 120, maxLockDuration: 119 }, base),
    ).toBeNull();
    expect(
      resolveOptions({ activationTimeout: 1, maxLockDuration: 2147483647 }),
    ).toBeTruthy();
  });
});
