import { describe, expect, it } from 'vitest';
import { shouldCountOpen } from './openTracker';

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe('shouldCountOpen', () => {
  it('counts a resource once per visit', () => {
    const store = fakeStorage();
    expect(shouldCountOpen('a', store)).toBe(true);
    expect(shouldCountOpen('a', store)).toBe(false);
    expect(shouldCountOpen('b', store)).toBe(true);
    expect(shouldCountOpen('a', store)).toBe(false);
  });

  it('ignores broken stored data', () => {
    expect(shouldCountOpen('a', fakeStorage({ 'ce-library-opened': 'not json' }))).toBe(true);
    expect(shouldCountOpen('a', fakeStorage({ 'ce-library-opened': '{"a":1}' }))).toBe(true);
  });

  it('still counts when storage cannot be written', () => {
    const store = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota');
      },
    };
    expect(shouldCountOpen('a', store)).toBe(true);
  });

  it('falls back to memory when storage is blocked', () => {
    expect(shouldCountOpen('memory-only', null)).toBe(true);
    expect(shouldCountOpen('memory-only', null)).toBe(false);
  });
});
