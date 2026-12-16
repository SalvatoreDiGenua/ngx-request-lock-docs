import type { PersistStorage } from '@jsverse/transloco-persist-lang';

// Both language and theme must work when the browser denies storage access.
export const preferences: PersistStorage = {
  getItem(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Keep the current selection in memory.
    }
  },
  removeItem(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Storage is unavailable.
    }
  },
};
