// At most SUGGESTION_LIMIT suggestions per browser per hour, counted in localStorage.
// A light brake on accidents and simple spam, not a security control: anyone can clear storage.
export const SUGGESTION_LIMIT = 5;
export const SUGGESTION_WINDOW_MS = 60 * 60 * 1000;
const STORAGE_KEY = 'ce-library-suggestions';

type Storage = Pick<globalThis.Storage, 'getItem' | 'setItem'>;

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null; // storage blocked by the browser
  }
}

/** The send times (ms) still inside the window. */
export function recentSends(store: Storage | null = storage(), now = Date.now()): number[] {
  if (!store) return [];
  try {
    const parsed: unknown = JSON.parse(store.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (t): t is number => typeof t === 'number' && t <= now && now - t < SUGGESTION_WINDOW_MS,
    );
  } catch {
    return [];
  }
}

export function canSendSuggestion(store: Storage | null = storage(), now = Date.now()): boolean {
  return recentSends(store, now).length < SUGGESTION_LIMIT;
}

export function recordSuggestion(store: Storage | null = storage(), now = Date.now()): void {
  if (!store) return;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify([...recentSends(store, now), now]));
  } catch {
    // storage full or blocked: nothing to do
  }
}
