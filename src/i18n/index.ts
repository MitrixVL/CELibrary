// UI text for the public site: t('key') in the active language (English or Kurdish Sorani).
// The visitor's choice is saved in localStorage; LocaleRoot applies it (and keeps /admin English).
import { useSyncExternalStore } from 'react';
import { ckb } from './ckb';
import { en, type TranslationKey } from './en';

export type { TranslationKey };
export type Locale = 'en' | 'ckb';

export const LOCALES: { value: Locale; name: string; dir: 'ltr' | 'rtl'; htmlLang: string }[] = [
  { value: 'en', name: 'English', dir: 'ltr', htmlLang: 'en' },
  { value: 'ckb', name: 'کوردی', dir: 'rtl', htmlLang: 'ckb' },
];

export const LOCALE_STORAGE_KEY = 'ce-library-locale';
const LOCALE_EVENT = 'ce-locale-change';

const DICTIONARIES: Record<Locale, Record<string, string>> = { en, ckb };

const isLocale = (value: unknown): value is Locale => value === 'en' || value === 'ckb';

// Used only when localStorage is blocked, so a switch still works until the page reloads.
let memoryLocale: Locale | null = null;

/** The language the visitor chose, or English. */
export function getStoredLocale(): Locale {
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(raw) ? raw : 'en';
  } catch {
    return 'en';
  }
}

/** Saves the visitor's choice; LocaleRoot re-renders the site in it. */
export function setStoredLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // storage blocked: the choice lasts until the page is reloaded
    memoryLocale = locale;
  }
  window.dispatchEvent(new Event(LOCALE_EVENT));
}

function subscribe(onChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === LOCALE_STORAGE_KEY) onChange();
  };
  window.addEventListener(LOCALE_EVENT, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(LOCALE_EVENT, onChange);
    window.removeEventListener('storage', onStorage);
  };
}

/** The visitor's chosen language, updating when it changes (in this tab or another). */
export function useStoredLocale(): Locale {
  return useSyncExternalStore(
    subscribe,
    () => memoryLocale ?? getStoredLocale(),
    () => 'en',
  );
}

// The language t() uses right now. LocaleRoot sets it before its children render.
let activeLocale: Locale = 'en';

export function setActiveLocale(locale: Locale): void {
  activeLocale = locale;
}

export function getCurrentLocale(): Locale {
  return activeLocale;
}

export function getLocaleInfo(locale: Locale = activeLocale) {
  return LOCALES.find((l) => l.value === locale) ?? LOCALES[0];
}

/** "Dec 11, 2026" / "11ی کانوونی یەکەم 2026" (browsers have no Kurdish date names, so not Intl). */
export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return t('date.short', {
    day: date.getDate(),
    month: t(`months.${date.getMonth() + 1}`),
    year: date.getFullYear(),
  });
}

export function t(
  key: TranslationKey | (string & {}),
  params?: Record<string, string | number>,
): string {
  let text = DICTIONARIES[activeLocale][key] ?? (en as Record<string, string>)[key] ?? key;
  if (!params) return text;

  for (const [paramKey, paramValue] of Object.entries(params)) {
    text = text.replaceAll(`{{${paramKey}}}`, String(paramValue));
  }
  return text;
}
