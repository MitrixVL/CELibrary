// Applies the language: t() uses it, <html lang dir> follow it, and the page re-renders when the
// visitor switches. The admin area (/admin) is English only and always left to right.
import { Fragment, useLayoutEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { getLocaleInfo, setActiveLocale, useStoredLocale } from '.';

export function LocaleRoot({ children }: { children: ReactNode }) {
  const stored = useStoredLocale();
  const { pathname } = useLocation();
  const locale = pathname === '/admin' || pathname.startsWith('/admin/') ? 'en' : stored;

  // Set before the children render, so every t() call below sees the right language.
  setActiveLocale(locale);

  useLayoutEffect(() => {
    const info = getLocaleInfo(locale);
    document.documentElement.lang = info.htmlLang;
    document.documentElement.dir = info.dir;
  }, [locale]);

  // A new key re-mounts the pages, so text kept in state (and memoised parts) is rebuilt too.
  return <Fragment key={locale}>{children}</Fragment>;
}
