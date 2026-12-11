import { describe, expect, it } from 'vitest';
import {
  SUGGESTION_WINDOW_MS,
  canSendSuggestion,
  recentSends,
  recordSuggestion,
} from './suggestionLimit';

function memory() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
}

describe('suggestion limit', () => {
  it('allows 5 sends an hour, then refuses', () => {
    const store = memory();
    const now = 1_000_000_000;
    for (let i = 0; i < 5; i++) {
      expect(canSendSuggestion(store, now + i)).toBe(true);
      recordSuggestion(store, now + i);
    }
    expect(canSendSuggestion(store, now + 10)).toBe(false);
  });

  it('forgets sends older than an hour', () => {
    const store = memory();
    for (let i = 0; i < 5; i++) recordSuggestion(store, i);
    expect(canSendSuggestion(store, SUGGESTION_WINDOW_MS + 5)).toBe(true);
    expect(recentSends(store, SUGGESTION_WINDOW_MS + 5)).toEqual([]);
  });

  it('ignores broken storage values and works without storage', () => {
    const store = memory();
    store.setItem('ce-library-suggestions', 'not json');
    expect(canSendSuggestion(store, 1)).toBe(true);
    expect(canSendSuggestion(null)).toBe(true);
  });
});
