import { useId, type InputHTMLAttributes, type RefObject } from 'react';
import { Search, X } from 'lucide-react';
import { t } from '../../i18n';

export interface SearchInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange' | 'type'
> {
  value: string;
  onValueChange: (value: string) => void;
  label?: string;
  onClear?: () => void;
  inputRef?: RefObject<HTMLInputElement | null>;
  shortcutHint?: string;
}

export function SearchInput({
  value,
  onValueChange,
  label,
  placeholder,
  onClear,
  inputRef,
  shortcutHint,
  id,
  className = '',
  ...rest
}: SearchInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const resolvedLabel = label ?? t('search.label');
  const resolvedPlaceholder = placeholder ?? t('search.placeholder');

  return (
    <div className="w-full">
      <label htmlFor={inputId} className="sr-only">
        {resolvedLabel}
      </label>
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute start-3.5 h-4 w-4 text-slate-500 dark:text-slate-400"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          placeholder={resolvedPlaceholder}
          className={[
            'w-full min-h-11 rounded-lg border border-slate-200 bg-white ps-10 pe-11 py-2 text-sm text-slate-900',
            'placeholder:text-slate-400 transition-colors hover:border-slate-300',
            'dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:border-slate-700',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white',
            'dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950',
            '[&::-webkit-search-cancel-button]:appearance-none',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...rest}
        />
        {value.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              onValueChange('');
              onClear?.();
            }}
            aria-label={t('search.clearLabel')}
            className="absolute end-1 flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:focus-visible:ring-blue-400 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          shortcutHint && (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute end-2.5 hidden h-6 min-w-6 items-center justify-center rounded border border-slate-200 bg-slate-50 px-1.5 font-mono text-xs text-slate-500 lg:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
            >
              {shortcutHint}
            </kbd>
          )
        )}
      </div>
    </div>
  );
}
