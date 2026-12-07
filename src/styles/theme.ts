import { useCallback, useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'ce-library-theme';
const THEME_EVENT = 'ce-theme-change';

function isValidThemeMode(value: string | null): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

export function getStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'system';
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isValidThemeMode(raw) ? raw : 'system';
  } catch {
    return 'system';
  }
}

export function resolveTheme(mode: ThemeMode): ResolvedTheme {
  if (mode === 'light' || mode === 'dark') return mode;
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function applyTheme(mode: ThemeMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota or private browsing errors
  }

  const resolved = resolveTheme(mode);
  document.documentElement.classList.toggle('dark', resolved === 'dark');
  window.dispatchEvent(new CustomEvent<ThemeMode>(THEME_EVENT, { detail: mode }));
}

export function useTheme() {
  const [mode, setModeState] = useState<ThemeMode>(() => getStoredTheme());
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
    resolveTheme(getStoredTheme()),
  );

  const syncFromCurrent = useCallback((nextMode: ThemeMode) => {
    setModeState(nextMode);
    setResolvedTheme(resolveTheme(nextMode));
  }, []);

  const setMode = useCallback(
    (nextMode: ThemeMode) => {
      applyTheme(nextMode);
      syncFromCurrent(nextMode);
    },
    [syncFromCurrent],
  );

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = resolvedTheme === 'dark' ? 'light' : 'dark';
    setMode(next);
  }, [resolvedTheme, setMode]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const onMediaChange = () => {
      const currentMode = getStoredTheme();
      if (currentMode === 'system') {
        const resolved = resolveTheme('system');
        document.documentElement.classList.toggle('dark', resolved === 'dark');
        setResolvedTheme(resolved);
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY) {
        const nextMode = getStoredTheme();
        const resolved = resolveTheme(nextMode);
        document.documentElement.classList.toggle('dark', resolved === 'dark');
        syncFromCurrent(nextMode);
      }
    };

    const onCustomThemeChange = () => {
      syncFromCurrent(getStoredTheme());
    };

    media.addEventListener('change', onMediaChange);
    window.addEventListener('storage', onStorage);
    window.addEventListener(THEME_EVENT, onCustomThemeChange);

    return () => {
      media.removeEventListener('change', onMediaChange);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(THEME_EVENT, onCustomThemeChange);
    };
  }, [syncFromCurrent]);

  return { mode, resolvedTheme, setMode, toggleTheme };
}
