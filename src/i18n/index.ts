import { en, type TranslationKey } from './en';

export type { TranslationKey };

export function getCurrentLocale(): 'en' {
  return 'en';
}

export function t(
  key: TranslationKey | (string & {}),
  params?: Record<string, string | number>,
): string {
  const dict: Record<string, string> = en;
  let text = dict[key] ?? key;
  if (!params) return text;

  for (const [paramKey, paramValue] of Object.entries(params)) {
    text = text.replaceAll(`{{${paramKey}}}`, String(paramValue));
  }
  return text;
}
