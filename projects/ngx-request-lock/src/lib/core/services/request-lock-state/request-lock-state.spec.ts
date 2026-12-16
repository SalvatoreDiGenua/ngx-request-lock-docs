import { RequestLockState } from './request-lock-state';
describe('Shared click window', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
  it('preserves the first owner even without a deadline', () => {
    const state = new RequestLockState(),
      owner = Symbol(),
      other = Symbol();
    state.click('x', owner, { activationTimeout: 500, maxLockDuration: null });
    vi.advanceTimersByTime(300);
    state.click('x', other, { activationTimeout: 500, maxLockDuration: 1000 });
    state.cancelWait('x', other);
    expect(state.locked('x')).toBe(true);
    vi.advanceTimersByTime(200);
    expect(state.locked('x')).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });
  it('drops all timers on destruction', () => {
    const state = new RequestLockState();
    state.click('x', Symbol(), { activationTimeout: 10, maxLockDuration: 100 });
    expect(vi.getTimerCount()).toBe(2);
    state.destroy();
    expect(vi.getTimerCount()).toBe(0);
  });
});
