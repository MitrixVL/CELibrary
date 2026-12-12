// English / کوردی. The header shows a button that switches to the other language; the mobile
// menu shows both as chips. The choice is saved, and LocaleRoot re-renders the site in it.
import { Languages } from 'lucide-react';
import { LOCALES, getCurrentLocale, setStoredLocale, t } from '../../i18n';
import { Chip } from '../ui';

export function LanguageButton({ className = '' }: { className?: string }) {
  const current = getCurrentLocale();
  const other = LOCALES.find((l) => l.value !== current) ?? LOCALES[0];
  return (
    <button
      type="button"
      onClick={() => setStoredLocale(other.value)}
      aria-label={t('language.change', { name: other.name })}
      lang={other.htmlLang}
      dir={other.dir}
      // font-sans: on English pages "کوردی" uses the device's own Arabic-script font, so English
      // visitors never download Noto Sans Arabic (166 KB) for one word.
      className={`inline-flex h-11 items-center gap-2 rounded-full bg-[#F5EFEA] px-3.5 font-sans text-sm sm:px-4 font-semibold text-[#111111] transition-colors hover:bg-[#ECE3DB] dark:bg-[#262320] dark:text-[#F7F4F1] dark:hover:bg-[#322E2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-[#F5EFEA] dark:focus-visible:ring-offset-[#141312] cursor-pointer ${className}`}
    >
      <Languages className="hidden h-4 w-4 sm:block" aria-hidden="true" />
      {other.name}
    </button>
  );
}

export function LanguageChips() {
  const current = getCurrentLocale();
  return (
    <div className="space-y-2.5">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#6C6560] dark:text-[#A8A099]">
        {t('language.label')}
      </p>
      <div className="flex flex-wrap gap-2">
        {LOCALES.map((l) => (
          <Chip
            key={l.value}
            selected={current === l.value}
            onClick={() => setStoredLocale(l.value)}
            lang={l.htmlLang}
            dir={l.dir}
          >
            {l.name}
          </Chip>
        ))}
      </div>
    </div>
  );
}
