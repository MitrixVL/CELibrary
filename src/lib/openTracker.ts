// Counts each resource at most once per visit (per browser tab, in sessionStorage), so reopening
// the same video or double-clicking a link does not inflate "popular". A light brake, not a
// security control: track_open (supabase/migrations/003_stats.sql) accepts any call.
const STORAGE_KEY = 'ce-library-opened';

type Storage = Pick<globalThis.Storage, 'getItem' | 'setItem'>;

function storage(): Storage | null {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage;
  } catch {
    return null; // storage blocked by the browser
  }
}

const memory = new Set<string>(); // used when storage is blocked

function readOpened(store: Storage): string[] {
  try {
    const parsed: unknown = JSON.parse(store.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * True the first time a resource is opened in this visit (and remembers it), false after that.
 */
export function shouldCountOpen(resourceId: string, store: Storage | null = storage()): boolean {
  if (!store) {
    if (memory.has(resourceId)) return false;
    memory.add(resourceId);
    return true;
  }
  const opened = readOpened(store);
  if (opened.includes(resourceId)) return false;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify([...opened, resourceId]));
  } catch {
    // storage full or blocked: count it anyway
  }
  return true;
}
