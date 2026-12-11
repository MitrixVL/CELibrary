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
          className="pointer-events-none absolute start-4 h-4 w-4 text-[#6C6560] dark:text-[#A8A099]"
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
            'w-full min-h-11 rounded-full border border-transparent bg-[#F5EFEA] ps-10 pe-11 py-2 text-sm text-[#111111]',
            'placeholder:text-[#6C6560] transition-colors hover:border-[#DED3CA]',
            'dark:bg-[#262320] dark:text-[#F7F4F1] dark:placeholder:text-[#9D958E] dark:hover:border-[#3D3733]',
            'focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-white',
            'dark:focus-visible:bg-[#1E1C1A] dark:focus-visible:ring-[#F5EFEA] dark:focus-visible:ring-offset-[#141312]',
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
            className="absolute end-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#111111] shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:bg-[#ECE3DB] dark:bg-[#141312] dark:text-[#F7F4F1] dark:hover:bg-[#322E2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-[#F5EFEA] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          shortcutHint && (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute end-2.5 hidden h-6 min-w-6 items-center justify-center rounded-full border border-[#E2D6CC] bg-white px-1.5 font-mono text-xs text-[#6C6560] lg:inline-flex dark:border-[#38332F] dark:bg-[#141312] dark:text-[#A8A099]"
            >
              {shortcutHint}
            </kbd>
          )
        )}
      </div>
    </div>
  );
}
