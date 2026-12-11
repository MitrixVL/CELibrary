import { useId, type InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Input({ label, hint, error, id, className = '', required, ...rest }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[#111111] dark:text-[#F7F4F1]"
        >
          {label}
          {required && (
            <span className="ms-1 text-rose-600 dark:text-rose-400" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <input
        id={inputId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={[
          'w-full min-h-11 rounded-2xl border bg-[#F5EFEA] px-4 py-2 text-sm text-[#111111]',
          'placeholder:text-[#847C76] transition-colors',
          'dark:bg-[#262320] dark:text-[#F7F4F1] dark:placeholder:text-[#8E867F]',
          'focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-white',
          'dark:focus-visible:bg-[#1E1C1A] dark:focus-visible:ring-[#F5EFEA] dark:focus-visible:ring-offset-[#141312]',
          'disabled:cursor-not-allowed disabled:opacity-60',
          error
            ? 'border-rose-600 dark:border-rose-400'
            : 'border-transparent hover:border-[#DED3CA] dark:hover:border-[#3D3733]',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      />

      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-rose-700 dark:text-rose-400"
        >
          {error}
        </p>
      )}

      {!error && hint && (
        <p id={hintId} className="text-xs text-[#6C6560] dark:text-[#A8A099]">
          {hint}
        </p>
      )}
    </div>
  );
}
